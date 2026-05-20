package com.tradementor.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradementor.ai.CertificationAgentService;
import com.tradementor.ai.DrillGenerationAgentService;
import com.tradementor.ai.SkillAnalysisAgentService;
import com.tradementor.dto.DrillDto;
import com.tradementor.exception.BadRequestException;
import com.tradementor.exception.ResourceNotFoundException;
import com.tradementor.model.AiDrill;
import com.tradementor.model.User;
import com.tradementor.repository.AiDrillRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class DrillService {

    private final AiDrillRepository drillRepository;
    private final DrillGenerationAgentService drillAgent;
    private final SkillAnalysisAgentService skillAgent;
    private final CertificationAgentService certAgent;
    private final ObjectMapper objectMapper;

    public Page<DrillDto> getUserDrills(User user, Pageable pageable) {
        return drillRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable)
            .map(d -> toDto(d, false));
    }

    public DrillDto getNewDrill(User user, String tradeCategory, String difficulty) {
        String trade = tradeCategory != null ? tradeCategory :
            (user.getTradeCategory() != null ? user.getTradeCategory() : "ELECTRICAL");
        String diff = difficulty != null ? difficulty : "BEGINNER";
        AiDrill drill = drillAgent.getOrGenerateDrill(user, trade, diff);
        return toDto(drill, false);
    }

    @Transactional
    public DrillDto completeDrill(Long drillId, Integer selectedAnswer, Integer timeTaken, User user) {
        AiDrill drill = drillRepository.findById(drillId)
            .orElseThrow(() -> new ResourceNotFoundException("Drill not found"));

        if (!drill.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Drill does not belong to this user");
        }
        if (Boolean.TRUE.equals(drill.getCompleted())) {
            throw new BadRequestException("Drill already completed");
        }

        boolean correct = selectedAnswer.equals(drill.getCorrectAnswer());
        int score = correct ? calculateScore(timeTaken) : 0;
        int xpEarned = correct ? drill.getXpReward() : (int)(drill.getXpReward() * 0.1);

        drill.setCompleted(true);
        drill.setCompletedAt(LocalDateTime.now());
        drill.setTimeTakenSeconds(timeTaken);
        drill.setScore(score);
        drill.setXpEarned(xpEarned);
        drillRepository.save(drill);

        // Update skills and XP
        skillAgent.updateSkillFromDrillCompletion(user, drill.getTradeCategory(), correct, timeTaken);
        certAgent.awardXp(user, "Drill completed: " + drill.getScenarioTitle(), xpEarned, "DRILL", drillId);
        certAgent.incrementDrillCount(user);

        return toDto(drill, true); // Include answer/explanation after completion
    }

    private int calculateScore(int timeTaken) {
        if (timeTaken <= 30) return 100;
        if (timeTaken <= 60) return 90;
        if (timeTaken <= 120) return 75;
        if (timeTaken <= 300) return 60;
        return 50;
    }

    private DrillDto toDto(AiDrill d, boolean includeAnswer) {
        List<DrillDto.OptionDto> options = List.of();
        try {
            List<Map<String, Object>> rawOptions = objectMapper.readValue(
                d.getOptions(), new TypeReference<>() {});
            options = rawOptions.stream()
                .map(o -> DrillDto.OptionDto.builder()
                    .id(((Number) o.get("id")).intValue())
                    .text((String) o.get("text"))
                    .build())
                .toList();
        } catch (Exception e) {
            log.warn("Failed to parse drill options for drill {}", d.getId());
        }

        DrillDto dto = DrillDto.builder()
            .id(d.getId())
            .tradeCategory(d.getTradeCategory())
            .scenarioTitle(d.getScenarioTitle())
            .scenarioDescription(d.getScenarioDescription())
            .symptoms(d.getSymptoms())
            .options(options)
            .difficulty(d.getDifficulty())
            .xpReward(d.getXpReward())
            .completed(d.getCompleted())
            .completedAt(d.getCompletedAt())
            .timeTakenSeconds(d.getTimeTakenSeconds())
            .score(d.getScore())
            .xpEarned(d.getXpEarned())
            .createdAt(d.getCreatedAt())
            .build();

        if (includeAnswer || Boolean.TRUE.equals(d.getCompleted())) {
            dto.setCorrectAnswer(d.getCorrectAnswer());
            dto.setExplanation(d.getExplanation());
            dto.setSafetyNotes(d.getSafetyNotes());
        }
        return dto;
    }
}
