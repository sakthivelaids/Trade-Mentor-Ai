package com.tradementor.dto;

import com.tradementor.model.Project;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProjectDto {
    private Long id;

    @NotBlank
    private String tradeCategory;

    @NotBlank
    private String title;

    private String description;

    @NotNull
    private Project.Difficulty difficulty;

    private Project.Status status;
    private List<String> requiredTools;
    private List<String> safetyChecklist;
    private Integer estimatedDurationHours;
    private Integer completionPercentage;
    private String aiNotes;
    private Integer xpReward;
    private LocalDateTime dueDate;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
