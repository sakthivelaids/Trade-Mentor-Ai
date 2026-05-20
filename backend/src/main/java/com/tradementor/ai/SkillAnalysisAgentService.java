package com.tradementor.ai;

import com.tradementor.model.FieldLog;
import com.tradementor.model.Skill;
import com.tradementor.model.User;
import com.tradementor.repository.FieldLogRepository;
import com.tradementor.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SkillAnalysisAgentService {

    private final OpenAiClient openAiClient;
    private final SkillRepository skillRepository;
    private final FieldLogRepository fieldLogRepository;

    public String analyzeFieldLogs(User user) {
        List<FieldLog> recentLogs = fieldLogRepository.findRecentByUserId(
            user.getId(), PageRequest.of(0, 5));

        if (recentLogs.isEmpty()) {
            return "No field logs found. Start logging your daily work to receive personalized AI feedback.";
        }

        String logSummary = recentLogs.stream()
            .map(log -> String.format("Date: %s | Hours: %s | Notes: %s | Mistakes: %s",
                log.getWorkDate(), log.getHoursWorked(),
                truncate(log.getWorkNotes(), 100),
                log.getMistakes() != null ? truncate(log.getMistakes(), 80) : "None"))
            .collect(Collectors.joining("\n"));

        List<OpenAiClient.ChatMessage> messages = List.of(
            OpenAiClient.ChatMessage.system("""
                You are an industrial vocational mentor analyzing apprentice field logs.
                Provide specific, actionable feedback in 150 words or less.
                Focus on safety, skill improvement, and common mistake patterns.
                """),
            OpenAiClient.ChatMessage.user(String.format("""
                Apprentice: %s | Trade: %s
                Recent field logs:
                %s
                
                Provide brief feedback on: 1) Key strengths observed, 2) Areas needing improvement, 3) One specific action to take this week.
                """, user.getFullName(), user.getTradeCategory(), logSummary))
        );

        try {
            return openAiClient.chat(messages, 300, false);
        } catch (Exception e) {
            log.error("Skill analysis AI error", e);
            return "Keep logging your daily work consistently. Focus on documenting mistakes and how you resolved them — this builds the most valuable learning record.";
        }
    }

    public void updateSkillFromDrillCompletion(User user, String tradeCategory, boolean correct, int timeTaken) {
        String skillName = mapTradeCategoryToSkill(tradeCategory);
        Skill skill = skillRepository.findByUserIdAndSkillName(user.getId(), skillName)
            .orElse(Skill.builder().user(user).skillName(skillName).build());

        long xpGain = correct ? (timeTaken < 60 ? 30 : timeTaken < 120 ? 20 : 10) : 5;
        skill.addXp(xpGain);
        skillRepository.save(skill);

        // Also update troubleshooting skill
        if (!skillName.equals("TROUBLESHOOTING")) {
            Skill troubleshootingSkill = skillRepository
                .findByUserIdAndSkillName(user.getId(), "TROUBLESHOOTING")
                .orElse(Skill.builder().user(user).skillName("TROUBLESHOOTING").build());
            troubleshootingSkill.addXp(correct ? 10 : 3);
            skillRepository.save(troubleshootingSkill);
        }
    }

    public void updateSkillFromFieldLog(User user, String tradeCategory, double hoursWorked) {
        String skillName = mapTradeCategoryToSkill(tradeCategory);
        Skill skill = skillRepository.findByUserIdAndSkillName(user.getId(), skillName)
            .orElse(Skill.builder().user(user).skillName(skillName).build());
        long xpGain = (long)(hoursWorked * 15);
        skill.addXp(xpGain);
        skillRepository.save(skill);

        // Safety compliance XP for every log
        Skill safetySkill = skillRepository
            .findByUserIdAndSkillName(user.getId(), "SAFETY_COMPLIANCE")
            .orElse(Skill.builder().user(user).skillName("SAFETY_COMPLIANCE").build());
        safetySkill.addXp(5);
        skillRepository.save(safetySkill);
    }

    private String mapTradeCategoryToSkill(String tradeCategory) {
        if (tradeCategory == null) return "TROUBLESHOOTING";
        return switch (tradeCategory.toUpperCase()) {
            case "ELECTRICAL" -> "ELECTRICAL_WIRING";
            case "HVAC" -> "HVAC_DIAGNOSTICS";
            case "PLUMBING" -> "PLUMBING";
            case "WELDING" -> "WELDING";
            case "MOTOR_REPAIR" -> "MOTOR_REPAIR";
            case "HYDRAULICS" -> "HYDRAULIC_SYSTEMS";
            default -> "TROUBLESHOOTING";
        };
    }

    private String truncate(String text, int maxLen) {
        if (text == null) return "";
        return text.length() > maxLen ? text.substring(0, maxLen) + "..." : text;
    }
}
