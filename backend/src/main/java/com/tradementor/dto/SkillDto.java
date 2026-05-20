package com.tradementor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SkillDto {
    private Long id;
    private String skillName;
    private String displayName;
    private BigDecimal score;
    private Long xp;
    private Integer level;
    private BigDecimal progressPercentage;
    private LocalDateTime lastUpdated;
}
