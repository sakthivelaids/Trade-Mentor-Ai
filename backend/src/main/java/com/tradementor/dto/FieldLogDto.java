package com.tradementor.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FieldLogDto {
    private Long id;
    private Long projectId;
    private String projectTitle;

    @NotNull
    private LocalDate workDate;

    @NotBlank
    private String workNotes;

    @NotNull @DecimalMin("0.1")
    private BigDecimal hoursWorked;

    private String mistakes;
    private List<String> toolsUsed;
    private String safetyObservations;
    private List<String> photoUrls;
    private String completionStatus;
    private String aiFeedback;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
