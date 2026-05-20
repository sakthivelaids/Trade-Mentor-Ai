package com.tradementor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LeaderboardEntryDto {
    private Long userId;
    private String firstName;
    private String lastName;
    private String tradeCategory;
    private Long totalXp;
    private Integer rank;
    private Integer drillsCompleted;
    private Integer projectsCompleted;
    private Integer certificationsEarned;
    private String profileImageUrl;
}
