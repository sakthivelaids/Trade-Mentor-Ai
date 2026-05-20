package com.tradementor.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "certifications")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Certification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "certification_name", nullable = false)
    private String certificationName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "badge_icon")
    private String badgeIcon;

    @Column(name = "awarded_date")
    private LocalDateTime awardedDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Status status = Status.LOCKED;

    @Column(name = "required_xp")
    @Builder.Default
    private Integer requiredXp = 0;

    @Column(name = "required_skills", columnDefinition = "jsonb")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    private String requiredSkills;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Status { LOCKED, IN_PROGRESS, AWARDED }
}
