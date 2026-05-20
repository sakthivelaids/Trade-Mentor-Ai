package com.tradementor.service;

import com.tradementor.ai.CertificationAgentService;
import com.tradementor.ai.SkillAnalysisAgentService;
import com.tradementor.dto.FieldLogDto;
import com.tradementor.exception.ResourceNotFoundException;
import com.tradementor.exception.UnauthorizedException;
import com.tradementor.model.FieldLog;
import com.tradementor.model.Project;
import com.tradementor.model.User;
import com.tradementor.repository.FieldLogRepository;
import com.tradementor.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FieldLogService {

    private final FieldLogRepository fieldLogRepository;
    private final ProjectRepository projectRepository;
    private final SkillAnalysisAgentService skillAgent;
    private final CertificationAgentService certAgent;

    public Page<FieldLogDto> getUserLogs(User user, Pageable pageable) {
        return fieldLogRepository.findByUserIdOrderByWorkDateDesc(user.getId(), pageable).map(this::toDto);
    }

    @Transactional
    public FieldLogDto createLog(FieldLogDto dto, User user) {
        FieldLog log = FieldLog.builder()
            .user(user)
            .workDate(dto.getWorkDate())
            .workNotes(dto.getWorkNotes())
            .hoursWorked(dto.getHoursWorked())
            .mistakes(dto.getMistakes())
            .toolsUsed(dto.getToolsUsed())
            .safetyObservations(dto.getSafetyObservations())
            .photoUrls(dto.getPhotoUrls())
            .completionStatus(dto.getCompletionStatus() != null ? dto.getCompletionStatus() : "IN_PROGRESS")
            .build();

        if (dto.getProjectId() != null) {
            projectRepository.findById(dto.getProjectId()).ifPresent(log::setProject);
        }

        FieldLog saved = fieldLogRepository.save(log);

        // Async skill update
        updateSkillsAsync(user, saved);

        return toDto(saved);
    }

    @Async
    protected void updateSkillsAsync(User user, FieldLog log) {
        try {
            String trade = user.getTradeCategory() != null ? user.getTradeCategory() : "GENERAL";
            skillAgent.updateSkillFromFieldLog(user, trade, log.getHoursWorked().doubleValue());
            certAgent.awardXp(user, "Field log submitted", 20, "FIELD_LOG", log.getId());
        } catch (Exception e) {
            // Non-critical, log and continue
        }
    }

    @Transactional
    public FieldLogDto updateLog(Long id, FieldLogDto dto, User user) {
        FieldLog log = fieldLogRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Field log not found"));
        if (!log.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Access denied");

        if (dto.getWorkNotes() != null) log.setWorkNotes(dto.getWorkNotes());
        if (dto.getHoursWorked() != null) log.setHoursWorked(dto.getHoursWorked());
        if (dto.getMistakes() != null) log.setMistakes(dto.getMistakes());
        if (dto.getToolsUsed() != null) log.setToolsUsed(dto.getToolsUsed());
        if (dto.getSafetyObservations() != null) log.setSafetyObservations(dto.getSafetyObservations());
        if (dto.getCompletionStatus() != null) log.setCompletionStatus(dto.getCompletionStatus());

        return toDto(fieldLogRepository.save(log));
    }

    @Transactional
    public void deleteLog(Long id, User user) {
        FieldLog log = fieldLogRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Field log not found"));
        if (!log.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Access denied");
        fieldLogRepository.delete(log);
    }

    public String getAiFeedback(User user) {
        return skillAgent.analyzeFieldLogs(user);
    }

    private FieldLogDto toDto(FieldLog l) {
        return FieldLogDto.builder()
            .id(l.getId())
            .projectId(l.getProject() != null ? l.getProject().getId() : null)
            .projectTitle(l.getProject() != null ? l.getProject().getTitle() : null)
            .workDate(l.getWorkDate())
            .workNotes(l.getWorkNotes())
            .hoursWorked(l.getHoursWorked())
            .mistakes(l.getMistakes())
            .toolsUsed(l.getToolsUsed())
            .safetyObservations(l.getSafetyObservations())
            .photoUrls(l.getPhotoUrls())
            .completionStatus(l.getCompletionStatus())
            .aiFeedback(l.getAiFeedback())
            .createdAt(l.getCreatedAt())
            .updatedAt(l.getUpdatedAt())
            .build();
    }
}
