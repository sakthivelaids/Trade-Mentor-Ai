package com.tradementor.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "skills", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "skill_name"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "skill_name", nullable = false)
    private String skillName;

    @Column(precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal score = BigDecimal.ZERO;

    @Builder.Default
    private Long xp = 0L;

    @Builder.Default
    private Integer level = 1;

    @Column(name = "progress_percentage", precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal progressPercentage = BigDecimal.ZERO;

    @Column(name = "last_updated", nullable = false)
    @Builder.Default
    private LocalDateTime lastUpdated = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() { this.lastUpdated = LocalDateTime.now(); }

    public void addXp(long amount) {
        this.xp += amount;
        recalculateLevel();
    }

    private void recalculateLevel() {
        // Level thresholds: 1=0, 2=100, 3=300, 4=600, 5=1000, 6=1500, 7=2100, 8=2800, 9=3600, 10=4500
        long[] thresholds = {0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500};
        int newLevel = 1;
        for (int i = thresholds.length - 1; i >= 0; i--) {
            if (this.xp >= thresholds[i]) { newLevel = i + 1; break; }
        }
        this.level = newLevel;
        long currentThreshold = thresholds[Math.min(newLevel - 1, thresholds.length - 1)];
        long nextThreshold = newLevel < thresholds.length ? thresholds[newLevel] : thresholds[thresholds.length - 1] + 1000;
        double progress = (double)(this.xp - currentThreshold) / (nextThreshold - currentThreshold) * 100;
        this.progressPercentage = BigDecimal.valueOf(Math.min(100, Math.max(0, progress)));
        this.score = BigDecimal.valueOf(Math.min(100, (double) this.xp / 45));
    }
}
