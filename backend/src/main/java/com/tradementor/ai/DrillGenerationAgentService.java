package com.tradementor.ai;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradementor.model.AiDrill;
import com.tradementor.model.User;
import com.tradementor.repository.AiDrillRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class DrillGenerationAgentService {

    private final OpenAiClient openAiClient;
    private final AiDrillRepository drillRepository;
    private final ObjectMapper objectMapper;
    private final Random random = new Random();

    /**
     * Get or generate a drill for a user. Reuses templates to save tokens.
     */
    public AiDrill getOrGenerateDrill(User user, String tradeCategory, String difficulty) {
        // First try to find an existing template to clone (token-efficient)
        List<AiDrill> templates = drillRepository
            .findByIsTemplateTrueAndTradeCategoryAndDifficulty(tradeCategory, difficulty);

        if (!templates.isEmpty()) {
            AiDrill template = templates.get(random.nextInt(templates.size()));
            return cloneDrillForUser(template, user);
        }

        // Fall back to AI generation
        return generateNewDrill(user, tradeCategory, difficulty);
    }

    private AiDrill cloneDrillForUser(AiDrill template, User user) {
        return drillRepository.save(AiDrill.builder()
            .user(user)
            .tradeCategory(template.getTradeCategory())
            .scenarioTitle(template.getScenarioTitle())
            .scenarioDescription(template.getScenarioDescription())
            .symptoms(template.getSymptoms())
            .options(template.getOptions())
            .correctAnswer(template.getCorrectAnswer())
            .explanation(template.getExplanation())
            .safetyNotes(template.getSafetyNotes())
            .difficulty(template.getDifficulty())
            .xpReward(template.getXpReward())
            .isTemplate(false)
            .completed(false)
            .build());
    }

    @Cacheable(value = "drillTemplates", key = "#tradeCategory + '_' + #difficulty + '_ai'")
    public AiDrill generateNewDrill(User user, String tradeCategory, String difficulty) {
        String prompt = buildDrillPrompt(tradeCategory, difficulty);
        List<OpenAiClient.ChatMessage> messages = List.of(
            OpenAiClient.ChatMessage.system("""
                You are an industrial safety trainer creating troubleshooting drills.
                Always respond with valid JSON only. No markdown, no extra text.
                """),
            OpenAiClient.ChatMessage.user(prompt)
        );

        try {
            String response = openAiClient.chat(messages, 800, true);
            return parseDrillResponse(response, user, tradeCategory, difficulty);
        } catch (Exception e) {
            log.error("Drill generation failed, using fallback", e);
            return getFallbackDrill(user, tradeCategory, difficulty);
        }
    }

    private String buildDrillPrompt(String tradeCategory, String difficulty) {
        return String.format("""
            Create a troubleshooting drill for a %s apprentice at %s level.
            
            Return this exact JSON structure:
            {
              "scenarioTitle": "brief title",
              "scenarioDescription": "2-3 sentence scenario description",
              "symptoms": ["symptom 1", "symptom 2", "symptom 3", "symptom 4"],
              "options": [
                {"id": 0, "text": "wrong answer option"},
                {"id": 1, "text": "correct answer option"},
                {"id": 2, "text": "wrong answer option"},
                {"id": 3, "text": "wrong answer option"}
              ],
              "correctAnswer": 1,
              "explanation": "detailed explanation of why the correct answer is right",
              "safetyNotes": "relevant safety precautions",
              "xpReward": 75
            }
            """, tradeCategory, difficulty);
    }

    private AiDrill parseDrillResponse(String json, User user, String tradeCategory, String difficulty) throws Exception {
        JsonNode node = objectMapper.readTree(json);
        return drillRepository.save(AiDrill.builder()
            .user(user)
            .tradeCategory(tradeCategory)
            .scenarioTitle(node.path("scenarioTitle").asText("Troubleshooting Scenario"))
            .scenarioDescription(node.path("scenarioDescription").asText())
            .symptoms(objectMapper.convertValue(node.path("symptoms"), new TypeReference<List<String>>() {}))
            .options(objectMapper.writeValueAsString(node.path("options")))
            .correctAnswer(node.path("correctAnswer").asInt(0))
            .explanation(node.path("explanation").asText())
            .safetyNotes(node.path("safetyNotes").asText())
            .difficulty(difficulty)
            .xpReward(node.path("xpReward").asInt(50))
            .isTemplate(false)
            .completed(false)
            .build());
    }

    private AiDrill getFallbackDrill(User user, String tradeCategory, String difficulty) {
        try {
            String fallbackOptions = objectMapper.writeValueAsString(List.of(
                objectMapper.createObjectNode().put("id", 0).put("text", "Ignore the issue and continue"),
                objectMapper.createObjectNode().put("id", 1).put("text", "Perform systematic diagnosis following safety protocols"),
                objectMapper.createObjectNode().put("id", 2).put("text", "Replace all components immediately"),
                objectMapper.createObjectNode().put("id", 3).put("text", "Call for emergency shutdown")
            ));
            return drillRepository.save(AiDrill.builder()
                .user(user)
                .tradeCategory(tradeCategory)
                .scenarioTitle("Equipment Malfunction Diagnosis")
                .scenarioDescription("A piece of equipment in your trade area is showing abnormal behavior. You need to diagnose and resolve the issue safely.")
                .symptoms(List.of("Unusual noise", "Performance degradation", "Warning indicator active", "Abnormal readings"))
                .options(fallbackOptions)
                .correctAnswer(1)
                .explanation("Systematic diagnosis following safety protocols is always the correct first step. Identify the root cause before taking action.")
                .safetyNotes("Always follow lockout/tagout procedures. Wear appropriate PPE. Document all findings.")
                .difficulty(difficulty)
                .xpReward(50)
                .isTemplate(false)
                .completed(false)
                .build());
        } catch (Exception e) {
            throw new RuntimeException("Failed to create fallback drill", e);
        }
    }
}
