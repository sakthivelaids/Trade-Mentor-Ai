package com.tradementor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CertificationDto {
    private Long id;
    private String certificationName;
    private String description;
    private String badgeIcon;
    private LocalDateTime awardedDate;
    private String status;
    private Integer requiredXp;
    private LocalDateTime createdAt;
}
