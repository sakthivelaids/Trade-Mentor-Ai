package com.tradementor.controller;

import com.tradementor.exception.BadRequestException;
import com.tradementor.model.User;
import com.tradementor.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @PutMapping("/profile")
    public ResponseEntity<Map<String, String>> updateProfile(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User user) {

        User managed = userRepository.findById(user.getId())
                .orElseThrow(() -> new BadRequestException("User not found"));

        if (body.containsKey("firstName")) managed.setFirstName(body.get("firstName"));
        if (body.containsKey("lastName")) managed.setLastName(body.get("lastName"));
        if (body.containsKey("tradeCategory")) managed.setTradeCategory(body.get("tradeCategory"));
        if (body.containsKey("preferredLanguage")) managed.setPreferredLanguage(body.get("preferredLanguage"));

        userRepository.save(managed);
        return ResponseEntity.ok(Map.of("message", "Profile updated successfully"));
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User user) {

        String currentPassword = body.get("currentPassword");
        String newPassword = body.get("newPassword");

        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (newPassword == null || newPassword.length() < 8) {
            throw new BadRequestException("New password must be at least 8 characters");
        }

        User managed = userRepository.findById(user.getId())
                .orElseThrow(() -> new BadRequestException("User not found"));
        managed.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(managed);

        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }
}
