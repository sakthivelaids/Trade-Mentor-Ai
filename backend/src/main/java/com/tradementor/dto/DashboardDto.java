package com.tradementor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DashboardDto {
    private UserStatsDto stats;
    private List<ProjectDto> recentProjects;
    private List<DrillDto> pendingDrills;
    private List<SkillDto> skills;
    private List<CertificationDto> certifications;
    private List<XpHistoryDto> recentXpHistory;
    private LeaderboardEntryDto leaderboardPosition;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class UserStatsDto {
        private Long totalXp;
        private Integer level;
        private Integer rank;
        private Long projectsCompleted;
        private Long drillsCompleted;
        private Long certificationsEarned;
        private Double totalHoursLogged;
        private Double avgSkillScore;
    }
}
