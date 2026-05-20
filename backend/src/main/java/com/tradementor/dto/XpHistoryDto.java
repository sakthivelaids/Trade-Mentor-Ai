package com.tradementor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class XpHistoryDto {
    private Long id;
    private String action;
    private Integer xpGained;
    private String sourceType;
    private Long sourceId;
    private LocalDateTime timestamp;
}
