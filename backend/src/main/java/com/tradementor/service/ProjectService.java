package com.tradementor.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradementor.ai.CertificationAgentService;
import com.tradementor.ai.TaskAssignmentAgentService;
import com.tradementor.dto.ProjectDto;
import com.tradementor.exception.ResourceNotFoundException;
import com.tradementor.exception.UnauthorizedException;
import com.tradementor.model.Project;
import com.tradementor.model.User;
import com.tradementor.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final TaskAssignmentAgentService taskAgent;
    private final CertificationAgentService certAgent;
    private final ObjectMapper objectMapper;

    public Page<ProjectDto> getUserProjects(User user, Pageable pageable) {
        return projectRepository.findByUserId(user.getId(), pageable).map(this::toDto);
    }

    public ProjectDto getProject(Long id, User user) {
        Project project = projectRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        if (!project.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Access denied");
        return toDto(project);
    }

    @Transactional
    public ProjectDto createProject(ProjectDto dto, User user) {
        Project project = Project.builder()
            .user(user)
            .tradeCategory(dto.getTradeCategory())
            .title(dto.getTitle())
            .description(dto.getDescription())
            .difficulty(dto.getDifficulty() != null ? dto.getDifficulty() : Project.Difficulty.BEGINNER)
            .status(Project.Status.ASSIGNED)
            .requiredTools(dto.getRequiredTools())
            .safetyChecklist(dto.getSafetyChecklist())
            .estimatedDurationHours(dto.getEstimatedDurationHours())
            .xpReward(dto.getXpReward() != null ? dto.getXpReward() : 100)
            .dueDate(dto.getDueDate())
            .build();
        return toDto(projectRepository.save(project));
    }

    @Transactional
    public ProjectDto createAiProject(User user) {
        Project.Difficulty difficulty = taskAgent.recommendDifficulty(user);
        String trade = user.getTradeCategory() != null ? user.getTradeCategory() : "ELECTRICAL";
        String aiResponse = taskAgent.generateProjectRecommendation(trade, difficulty.name(), user.getFirstName());

        try {
            JsonNode node = objectMapper.readTree(aiResponse);
            Project project = Project.builder()
                .user(user)
                .tradeCategory(trade)
                .title(node.path("title").asText("AI-Generated Project"))
                .description(node.path("description").asText())
                .difficulty(difficulty)
                .status(Project.Status.ASSIGNED)
                .estimatedDurationHours(node.path("estimatedDurationHours").asInt(4))
                .aiNotes(node.path("aiNotes").asText())
                .xpReward(node.path("xpReward").asInt(100))
                .build();

            if (node.has("requiredTools")) {
                project.setRequiredTools(objectMapper.convertValue(node.path("requiredTools"),
                    objectMapper.getTypeFactory().constructCollectionType(List.class, String.class)));
            }
            if (node.has("safetyChecklist")) {
                project.setSafetyChecklist(objectMapper.convertValue(node.path("safetyChecklist"),
                    objectMapper.getTypeFactory().constructCollectionType(List.class, String.class)));
            }
            return toDto(projectRepository.save(project));
        } catch (Exception e) {
            log.error("Failed to parse AI project response", e);
            return createProject(ProjectDto.builder()
                .tradeCategory(trade).title("AI Assigned Project").difficulty(difficulty)
                .xpReward(100).build(), user);
        }
    }

    @Transactional
    public ProjectDto updateProject(Long id, ProjectDto dto, User user) {
        Project project = projectRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        if (!project.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Access denied");

        if (dto.getTitle() != null) project.setTitle(dto.getTitle());
        if (dto.getDescription() != null) project.setDescription(dto.getDescription());
        if (dto.getDifficulty() != null) project.setDifficulty(dto.getDifficulty());
        if (dto.getStatus() != null) {
            project.setStatus(dto.getStatus());
            if (dto.getStatus() == Project.Status.COMPLETED && project.getCompletedAt() == null) {
                project.setCompletedAt(LocalDateTime.now());
                certAgent.awardXp(user, "Project completed: " + project.getTitle(),
                    project.getXpReward(), "PROJECT", project.getId());
                certAgent.incrementProjectCount(user);
            }
        }
        if (dto.getCompletionPercentage() != null) project.setCompletionPercentage(dto.getCompletionPercentage());
        if (dto.getRequiredTools() != null) project.setRequiredTools(dto.getRequiredTools());
        if (dto.getSafetyChecklist() != null) project.setSafetyChecklist(dto.getSafetyChecklist());
        if (dto.getDueDate() != null) project.setDueDate(dto.getDueDate());

        return toDto(projectRepository.save(project));
    }

    @Transactional
    public void deleteProject(Long id, User user) {
        Project project = projectRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        if (!project.getUser().getId().equals(user.getId())) throw new UnauthorizedException("Access denied");
        projectRepository.delete(project);
    }

    private ProjectDto toDto(Project p) {
        return ProjectDto.builder()
            .id(p.getId())
            .tradeCategory(p.getTradeCategory())
            .title(p.getTitle())
            .description(p.getDescription())
            .difficulty(p.getDifficulty())
            .status(p.getStatus())
            .requiredTools(p.getRequiredTools())
            .safetyChecklist(p.getSafetyChecklist())
            .estimatedDurationHours(p.getEstimatedDurationHours())
            .completionPercentage(p.getCompletionPercentage())
            .aiNotes(p.getAiNotes())
            .xpReward(p.getXpReward())
            .dueDate(p.getDueDate())
            .completedAt(p.getCompletedAt())
            .createdAt(p.getCreatedAt())
            .updatedAt(p.getUpdatedAt())
            .build();
    }
}
