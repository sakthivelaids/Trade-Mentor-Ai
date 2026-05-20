package com.tradementor.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradementor.model.Project;
import com.tradementor.model.Skill;
import com.tradementor.model.User;
import com.tradementor.repository.ProjectRepository;
import com.tradementor.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskAssignmentAgentService {

    private final OpenAiClient openAiClient;
    private final SkillRepository skillRepository;
    private final ProjectRepository projectRepository;
    private final ObjectMapper objectMapper;

    public Project.Difficulty recommendDifficulty(User user) {
        List<Skill> skills = skillRepository.findByUserId(user.getId());
        if (skills.isEmpty()) return Project.Difficulty.BEGINNER;
        double avgLevel = skills.stream().mapToInt(Skill::getLevel).average().orElse(1.0);
        if (avgLevel >= 7) return Project.Difficulty.EXPERT;
        if (avgLevel >= 5) return Project.Difficulty.ADVANCED;
        if (avgLevel >= 3) return Project.Difficulty.INTERMEDIATE;
        return Project.Difficulty.BEGINNER;
    }

    @Cacheable(value = "aiResponses", key = "'task_' + #tradeCategory + '_' + #difficulty")
    public String generateProjectRecommendation(String tradeCategory, String difficulty, String apprenticeName) {
        String prompt = buildTaskPrompt(tradeCategory, difficulty, apprenticeName);
        List<OpenAiClient.ChatMessage> messages = List.of(
            OpenAiClient.ChatMessage.system("""
                You are an expert industrial vocational trainer. Generate practical, 
                safety-conscious project assignments for trade apprentices. 
                Always respond in valid JSON format.
                """),
            OpenAiClient.ChatMessage.user(prompt)
        );
        try {
            return openAiClient.chat(messages, 600, true);
        } catch (Exception e) {
            log.error("Task assignment AI error", e);
            return getFallbackRecommendation(tradeCategory, difficulty);
        }
    }

    public String generateLearningPath(User user) {
        List<Skill> skills = skillRepository.findByUserId(user.getId());
        Map<String, Integer> skillLevels = skills.stream()
            .collect(Collectors.toMap(Skill::getSkillName, Skill::getLevel));

        String skillSummary = skillLevels.entrySet().stream()
            .map(e -> e.getKey() + ": Level " + e.getValue())
            .collect(Collectors.joining(", "));

        List<OpenAiClient.ChatMessage> messages = List.of(
            OpenAiClient.ChatMessage.system("""
                You are an industrial vocational training advisor. 
                Provide concise, actionable learning path recommendations.
                """),
            OpenAiClient.ChatMessage.user(String.format("""
                Apprentice: %s
                Trade: %s
                Current skill levels: %s
                
                Provide a 3-step learning path recommendation in 150 words or less.
                Focus on their weakest skills and practical next steps.
                """, user.getFullName(), user.getTradeCategory(), skillSummary))
        );
        try {
            return openAiClient.chat(messages, 300, false);
        } catch (Exception e) {
            log.error("Learning path AI error", e);
            return "Focus on completing assigned drills and field logs to build your skill profile.";
        }
    }

    private String buildTaskPrompt(String tradeCategory, String difficulty, String name) {
        return String.format("""
            Generate a vocational project assignment for a %s apprentice.
            Difficulty: %s
            Apprentice: %s
            
            Return JSON with these exact fields:
            {
              "title": "project title",
              "description": "detailed description (2-3 sentences)",
              "requiredTools": ["tool1", "tool2", "tool3"],
              "safetyChecklist": ["safety item 1", "safety item 2", "safety item 3"],
              "estimatedDurationHours": 4,
              "aiNotes": "mentor tip for this project",
              "xpReward": 150
            }
            """, tradeCategory, difficulty, name);
    }

    private String getFallbackRecommendation(String tradeCategory, String difficulty) {
        return """
            {
              "title": "Routine Inspection and Maintenance",
              "description": "Perform a systematic inspection of equipment in your trade area. Document findings and identify any maintenance needs.",
              "requiredTools": ["Inspection checklist", "Multimeter", "Safety PPE"],
              "safetyChecklist": ["Wear appropriate PPE", "Follow lockout/tagout procedures", "Document all findings"],
              "estimatedDurationHours": 3,
              "aiNotes": "Focus on systematic documentation and safety compliance.",
              "xpReward": 100
            }
            """;
    }
}
