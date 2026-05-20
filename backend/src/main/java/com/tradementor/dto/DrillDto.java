package com.tradementor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DrillDto {
    private Long id;
    private String tradeCategory;
    private String scenarioTitle;
    private String scenarioDescription;
    private List<String> symptoms;
    private List<OptionDto> options;
    private String difficulty;
    private Integer xpReward;
    private Boolean completed;
    private LocalDateTime completedAt;
    private Integer timeTakenSeconds;
    private Integer score;
    private Integer xpEarned;
    private LocalDateTime createdAt;

    // Only included after completion
    private Integer correctAnswer;
    private String explanation;
    private String safetyNotes;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class OptionDto {
        private Integer id;
        private String text;
    }
}
