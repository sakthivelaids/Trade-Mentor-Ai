package com.tradementor.controller;

import com.tradementor.dto.CertificationDto;
import com.tradementor.model.User;
import com.tradementor.repository.CertificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/certifications")
@RequiredArgsConstructor
public class CertificationController {

    private final CertificationRepository certificationRepository;

    @GetMapping
    public ResponseEntity<List<CertificationDto>> getCertifications(@AuthenticationPrincipal User user) {
        List<CertificationDto> certs = certificationRepository.findByUserId(user.getId()).stream()
            .map(c -> CertificationDto.builder()
                .id(c.getId())
                .certificationName(c.getCertificationName())
                .description(c.getDescription())
                .badgeIcon(c.getBadgeIcon())
                .awardedDate(c.getAwardedDate())
                .status(c.getStatus().name())
                .requiredXp(c.getRequiredXp())
                .createdAt(c.getCreatedAt())
                .build())
            .toList();
        return ResponseEntity.ok(certs);
    }
}
