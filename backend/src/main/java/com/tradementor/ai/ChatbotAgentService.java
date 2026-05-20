package com.tradementor.ai;

import com.tradementor.dto.ChatMessageDto;
import com.tradementor.model.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatbotAgentService {

    private final OpenAiClient openAiClient;

    public String chat(User user, ChatMessageDto request) {
        List<OpenAiClient.ChatMessage> messages = new ArrayList<>();

        // System prompt - token-efficient, reusable
        messages.add(OpenAiClient.ChatMessage.system(buildSystemPrompt(user, request.getLanguage())));

        // Add conversation history (limit to last 6 messages for token efficiency)
        if (request.getHistory() != null) {
            int start = Math.max(0, request.getHistory().size() - 6);
            for (int i = start; i < request.getHistory().size(); i++) {
                var msg = request.getHistory().get(i);
                messages.add(new OpenAiClient.ChatMessage(msg.getRole(), msg.getContent()));
            }
        }

        // Add current message
        messages.add(OpenAiClient.ChatMessage.user(request.getMessage()));

        try {
            return openAiClient.chat(messages, 500, false);
        } catch (Exception e) {
            log.error("Chatbot AI error", e);
            return getFallbackResponse(request.getMessage(), request.getLanguage());
        }
    }

    private String buildSystemPrompt(User user, String language) {
        String lang = language != null ? language : user.getPreferredLanguage();
        String trade = user.getTradeCategory() != null ? user.getTradeCategory() : "general industrial";

        return String.format("""
            You are TradeMentor AI, an expert industrial vocational mentor for %s apprentices.
            Apprentice: %s | Level: intermediate
            Language: Respond in %s. If asked in another language, respond in that language.
            
            Guidelines:
            - Give practical, safety-first advice
            - Use simple language for beginners
            - Always mention relevant safety precautions
            - Keep responses concise (under 200 words unless detailed explanation needed)
            - Reference real industrial standards when relevant (NEC, OSHA, etc.)
            """, trade, user.getFirstName(), getLanguageName(lang));
    }

    private String getLanguageName(String code) {
        return switch (code) {
            case "ta" -> "Tamil";
            case "hi" -> "Hindi";
            case "es" -> "Spanish";
            case "fr" -> "French";
            case "ar" -> "Arabic";
            default -> "English";
        };
    }

    private String getFallbackResponse(String message, String language) {
        return "I'm having trouble connecting right now. Please try again in a moment. " +
               "For urgent safety questions, always consult your supervisor or refer to your trade's safety manual.";
    }
}
