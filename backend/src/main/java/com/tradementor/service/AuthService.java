package com.tradementor.service;

import com.tradementor.ai.CertificationAgentService;
import com.tradementor.dto.auth.AuthResponse;
import com.tradementor.dto.auth.LoginRequest;
import com.tradementor.dto.auth.RegisterRequest;
import com.tradementor.exception.BadRequestException;
import com.tradementor.exception.ResourceNotFoundException;
import com.tradementor.model.*;
import com.tradementor.repository.*;
import com.tradementor.security.JwtTokenProvider;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final CertificationRepository certificationRepository;
    private final LeaderboardRepository leaderboardRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }

        User user = User.builder()
            .email(request.getEmail())
            .passwordHash(passwordEncoder.encode(request.getPassword()))
            .firstName(request.getFirstName())
            .lastName(request.getLastName())
            .tradeCategory(request.getTradeCategory())
            .preferredLanguage(request.getPreferredLanguage())
            .verificationToken(UUID.randomUUID().toString())
            .emailVerified(false)
            .build();

        user = userRepository.save(user);
        initializeUserData(user);

        // Send verification email (non-blocking)
        try {
            emailService.sendVerificationEmail(user.getEmail(), user.getVerificationToken(), user.getFirstName());
        } catch (Exception e) {
            log.warn("Failed to send verification email to {}", user.getEmail());
        }

        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findActiveByEmail(request.getEmail())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String refreshToken = tokenProvider.generateRefreshToken(user);
        user.setRefreshToken(refreshToken);
        userRepository.save(user);

        return buildAuthResponse(user);
    }

    public AuthResponse refreshToken(String refreshToken) {
        User user = userRepository.findByRefreshToken(refreshToken)
            .orElseThrow(() -> new BadRequestException("Invalid refresh token"));

        if (!tokenProvider.isTokenValid(refreshToken)) {
            throw new BadRequestException("Refresh token expired");
        }

        String newRefreshToken = tokenProvider.generateRefreshToken(user);
        user.setRefreshToken(newRefreshToken);
        userRepository.save(user);

        return buildAuthResponse(user);
    }

    public void logout(Long userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setRefreshToken(null);
            userRepository.save(user);
        });
    }

    public void forgotPassword(String email) {
        userRepository.findByEmail(email).ifPresent(user -> {
            String token = UUID.randomUUID().toString();
            user.setResetToken(token);
            user.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
            userRepository.save(user);
            try {
                emailService.sendPasswordResetEmail(user.getEmail(), token, user.getFirstName());
            } catch (Exception e) {
                log.error("Failed to send password reset email", e);
            }
        });
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        User user = userRepository.findByResetToken(token)
            .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset token has expired");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    public void verifyEmail(String token) {
        User user = userRepository.findByVerificationToken(token)
            .orElseThrow(() -> new BadRequestException("Invalid verification token"));
        user.setEmailVerified(true);
        user.setVerificationToken(null);
        userRepository.save(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        String accessToken = tokenProvider.generateAccessToken(user);
        String refreshToken = user.getRefreshToken() != null
            ? user.getRefreshToken()
            : tokenProvider.generateRefreshToken(user);

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .tokenType("Bearer")
            .expiresIn(tokenProvider.getExpirationMs())
            .user(AuthResponse.UserInfo.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .tradeCategory(user.getTradeCategory())
                .preferredLanguage(user.getPreferredLanguage())
                .emailVerified(user.getEmailVerified())
                .profileImageUrl(user.getProfileImageUrl())
                .build())
            .build();
    }

    @Transactional
    private void initializeUserData(User user) {
        // Initialize 9 skills
        List<String> skillNames = List.of(
            "ELECTRICAL_WIRING", "TRANSFORMER_DIAGNOSTICS", "HVAC_DIAGNOSTICS",
            "PLUMBING", "WELDING", "SAFETY_COMPLIANCE",
            "TROUBLESHOOTING", "MOTOR_REPAIR", "HYDRAULIC_SYSTEMS"
        );
        for (String skillName : skillNames) {
            skillRepository.save(Skill.builder().user(user).skillName(skillName).build());
        }

        // Initialize certifications
        List<Object[]> certs = List.of(
            new Object[]{"Safety Expert", "Demonstrated mastery of industrial safety protocols", "shield", 500},
            new Object[]{"Pipe Installation Specialist", "Proficient in commercial and industrial pipe installation", "pipe", 750},
            new Object[]{"HVAC Beginner", "Foundational knowledge of HVAC systems", "thermometer", 300},
            new Object[]{"Electrical Troubleshooter", "Skilled in diagnosing electrical system faults", "zap", 600},
            new Object[]{"Industrial Maintenance Technician", "Comprehensive industrial maintenance competency", "wrench", 1000},
            new Object[]{"Transformer Diagnostics Expert", "Advanced expertise in transformer diagnostics", "cpu", 800}
        );
        for (Object[] cert : certs) {
            certificationRepository.save(Certification.builder()
                .user(user)
                .certificationName((String) cert[0])
                .description((String) cert[1])
                .badgeIcon((String) cert[2])
                .requiredXp((Integer) cert[3])
                .status(Certification.Status.LOCKED)
                .build());
        }

        // Initialize leaderboard entry
        leaderboardRepository.save(Leaderboard.builder().user(user).totalXp(0L).build());
    }
}
