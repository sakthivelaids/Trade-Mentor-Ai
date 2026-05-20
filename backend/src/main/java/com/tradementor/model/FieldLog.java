package com.tradementor.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "field_logs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FieldLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    private Project project;

    @Column(name = "work_date", nullable = false)
    @Builder.Default
    private LocalDate workDate = LocalDate.now();

    @Column(name = "work_notes", nullable = false, columnDefinition = "TEXT")
    private String workNotes;

    @Column(name = "hours_worked", nullable = false, precision = 4, scale = 2)
    private BigDecimal hoursWorked;

    @Column(columnDefinition = "TEXT")
    private String mistakes;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "tools_used", columnDefinition = "text[]")
    private List<String> toolsUsed;

    @Column(name = "safety_observations", columnDefinition = "TEXT")
    private String safetyObservations;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "photo_urls", columnDefinition = "text[]")
    private List<String> photoUrls;

    @Column(name = "completion_status")
    @Builder.Default
    private String completionStatus = "IN_PROGRESS";

    @Column(name = "ai_feedback", columnDefinition = "TEXT")
    private String aiFeedback;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = LocalDateTime.now(); }
}
