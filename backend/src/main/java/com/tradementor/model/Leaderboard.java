package com.tradementor.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "leaderboard")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Leaderboard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "total_xp")
    @Builder.Default
    private Long totalXp = 0L;

    @Column
    private Integer rank;

    @Column(name = "drills_completed")
    @Builder.Default
    private Integer drillsCompleted = 0;

    @Column(name = "projects_completed")
    @Builder.Default
    private Integer projectsCompleted = 0;

    @Column(name = "certifications_earned")
    @Builder.Default
    private Integer certificationsEarned = 0;

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = LocalDateTime.now(); }
}
