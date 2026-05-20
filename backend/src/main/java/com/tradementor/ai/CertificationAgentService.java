package com.tradementor.ai;

import com.tradementor.model.Certification;
import com.tradementor.model.Leaderboard;
import com.tradementor.model.User;
import com.tradementor.model.XpHistory;
import com.tradementor.repository.CertificationRepository;
import com.tradementor.repository.LeaderboardRepository;
import com.tradementor.repository.SkillRepository;
import com.tradementor.repository.XpHistoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CertificationAgentService {

    private final CertificationRepository certificationRepository;
    private final LeaderboardRepository leaderboardRepository;
    private final SkillRepository skillRepository;
    private final XpHistoryRepository xpHistoryRepository;

    @Transactional
    public void awardXp(User user, String action, int xpAmount, String sourceType, Long sourceId) {
        // Save XP history
        xpHistoryRepository.save(XpHistory.builder()
            .user(user)
            .action(action)
            .xpGained(xpAmount)
            .sourceType(sourceType)
            .sourceId(sourceId)
            .build());

        // Update leaderboard
        Leaderboard entry = leaderboardRepository.findByUserId(user.getId())
            .orElse(Leaderboard.builder().user(user).totalXp(0L).build());
        entry.setTotalXp(entry.getTotalXp() + xpAmount);
        leaderboardRepository.save(entry);

        // Check certifications
        checkAndAwardCertifications(user, entry.getTotalXp());
    }

    @Transactional
    public void checkAndAwardCertifications(User user, long totalXp) {
        List<Certification> locked = certificationRepository
            .findByUserIdAndStatus(user.getId(), Certification.Status.LOCKED);

        for (Certification cert : locked) {
            if (totalXp >= cert.getRequiredXp()) {
                cert.setStatus(Certification.Status.AWARDED);
                cert.setAwardedDate(LocalDateTime.now());
                certificationRepository.save(cert);
                log.info("Certification awarded: {} to user {}", cert.getCertificationName(), user.getId());
            }
        }
    }

    @Transactional
    public void incrementDrillCount(User user) {
        Leaderboard entry = leaderboardRepository.findByUserId(user.getId())
            .orElse(Leaderboard.builder().user(user).build());
        entry.setDrillsCompleted(entry.getDrillsCompleted() + 1);
        leaderboardRepository.save(entry);
    }

    @Transactional
    public void incrementProjectCount(User user) {
        Leaderboard entry = leaderboardRepository.findByUserId(user.getId())
            .orElse(Leaderboard.builder().user(user).build());
        entry.setProjectsCompleted(entry.getProjectsCompleted() + 1);
        leaderboardRepository.save(entry);
    }

    @Scheduled(fixedRate = 3600000) // Every hour
    @Transactional
    public void recalculateLeaderboardRanks() {
        try {
            leaderboardRepository.recalculateRanks();
            log.debug("Leaderboard ranks recalculated");
        } catch (Exception e) {
            log.error("Failed to recalculate leaderboard ranks", e);
        }
    }

    public int calculateUserLevel(long totalXp) {
        long[] thresholds = {0, 500, 1500, 3000, 5000, 8000, 12000, 17000, 23000, 30000};
        int level = 1;
        for (int i = thresholds.length - 1; i >= 0; i--) {
            if (totalXp >= thresholds[i]) { level = i + 1; break; }
        }
        return level;
    }
}
