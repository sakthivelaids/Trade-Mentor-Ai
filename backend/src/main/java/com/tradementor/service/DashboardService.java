package com.tradementor.service;

import com.tradementor.dto.*;
import com.tradementor.model.User;
import com.tradementor.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final AiDrillRepository drillRepository;
    private final SkillRepository skillRepository;
    private final CertificationRepository certificationRepository;
    private final XpHistoryRepository xpHistoryRepository;
    private final LeaderboardRepository leaderboardRepository;
    private final FieldLogRepository fieldLogRepository;

    @Transactional(readOnly = true)
    public DashboardDto getDashboard(User user) {
        Long userId = user.getId();

        Long totalXp = xpHistoryRepository.sumXpByUserId(userId);
        if (totalXp == null) totalXp = 0L;
        long projectsCompleted = projectRepository.countCompletedByUserId(userId);
        long drillsCompleted = drillRepository.countCompletedByUserId(userId);
        long certsEarned = certificationRepository.countByUserIdAndStatus(userId, com.tradementor.model.Certification.Status.AWARDED);
        Double totalHours = fieldLogRepository.sumHoursWorkedByUserId(userId);
        Double avgScore = skillRepository.avgScoreByUserId(userId);

        var leaderboardEntry = leaderboardRepository.findByUserId(userId);
        int rank = leaderboardEntry.map(l -> l.getRank() != null ? l.getRank() : 0).orElse(0);
        int level = calculateLevel(totalXp);

        DashboardDto.UserStatsDto stats = DashboardDto.UserStatsDto.builder()
            .totalXp(totalXp).level(level).rank(rank)
            .projectsCompleted(projectsCompleted).drillsCompleted(drillsCompleted)
            .certificationsEarned(certsEarned)
            .totalHoursLogged(totalHours != null ? totalHours : 0.0)
            .avgSkillScore(avgScore != null ? avgScore : 0.0)
            .build();

        List<ProjectDto> recentProjects = projectRepository
            .findRecentByUserId(userId, PageRequest.of(0, 5))
            .stream().map(p -> ProjectDto.builder()
                .id(p.getId()).title(p.getTitle()).tradeCategory(p.getTradeCategory())
                .difficulty(p.getDifficulty()).status(p.getStatus())
                .completionPercentage(p.getCompletionPercentage()).xpReward(p.getXpReward())
                .createdAt(p.getCreatedAt()).build())
            .toList();

        List<DrillDto> pendingDrills = drillRepository
            .findPendingByUserId(userId, PageRequest.of(0, 3))
            .stream().map(d -> DrillDto.builder()
                .id(d.getId()).scenarioTitle(d.getScenarioTitle())
                .tradeCategory(d.getTradeCategory()).difficulty(d.getDifficulty())
                .xpReward(d.getXpReward()).completed(d.getCompleted())
                .createdAt(d.getCreatedAt()).build())
            .toList();

        List<SkillDto> skills = skillRepository.findByUserId(userId).stream()
            .map(s -> SkillDto.builder()
                .id(s.getId()).skillName(s.getSkillName())
                .displayName(toTitleCase(s.getSkillName()))
                .score(s.getScore()).xp(s.getXp()).level(s.getLevel())
                .progressPercentage(s.getProgressPercentage())
                .lastUpdated(s.getLastUpdated()).build())
            .toList();

        List<CertificationDto> certs = certificationRepository.findByUserId(userId).stream()
            .map(c -> CertificationDto.builder()
                .id(c.getId()).certificationName(c.getCertificationName())
                .description(c.getDescription()).badgeIcon(c.getBadgeIcon())
                .awardedDate(c.getAwardedDate()).status(c.getStatus().name())
                .requiredXp(c.getRequiredXp()).build())
            .toList();

        List<XpHistoryDto> xpHistory = xpHistoryRepository
            .findByUserIdOrderByTimestampDesc(userId, PageRequest.of(0, 10))
            .stream().map(x -> XpHistoryDto.builder()
                .id(x.getId()).action(x.getAction()).xpGained(x.getXpGained())
                .sourceType(x.getSourceType()).sourceId(x.getSourceId())
                .timestamp(x.getTimestamp()).build())
            .toList();

        LeaderboardEntryDto leaderboardPos = leaderboardEntry.map(l -> LeaderboardEntryDto.builder()
            .userId(userId).firstName(user.getFirstName()).lastName(user.getLastName())
            .tradeCategory(user.getTradeCategory()).totalXp(l.getTotalXp())
            .rank(l.getRank()).drillsCompleted(l.getDrillsCompleted())
            .projectsCompleted(l.getProjectsCompleted())
            .certificationsEarned(l.getCertificationsEarned()).build())
            .orElse(null);

        return DashboardDto.builder()
            .stats(stats).recentProjects(recentProjects).pendingDrills(pendingDrills)
            .skills(skills).certifications(certs).recentXpHistory(xpHistory)
            .leaderboardPosition(leaderboardPos).build();
    }

    private int calculateLevel(long xp) {
        long[] thresholds = {0, 500, 1500, 3000, 5000, 8000, 12000, 17000, 23000, 30000};
        int level = 1;
        for (int i = thresholds.length - 1; i >= 0; i--) {
            if (xp >= thresholds[i]) { level = i + 1; break; }
        }
        return level;
    }

    private String toTitleCase(String name) {
        if (name == null || name.isEmpty()) return "";
        String[] words = name.replace("_", " ").toLowerCase().split(" ");
        StringBuilder sb = new StringBuilder();
        for (String word : words) {
            if (!word.isEmpty()) {
                if (sb.length() > 0) sb.append(" ");
                sb.append(Character.toUpperCase(word.charAt(0))).append(word.substring(1));
            }
        }
        return sb.toString();
    }
}
