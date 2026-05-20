package com.tradementor.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ChatMessageDto {
    @NotBlank
    private String message;
    private String language;
    private String tradeContext;
    private List<ConversationMessage> history;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ConversationMessage {
        private String role;   // "user" or "assistant"
        private String content;
    }
}
