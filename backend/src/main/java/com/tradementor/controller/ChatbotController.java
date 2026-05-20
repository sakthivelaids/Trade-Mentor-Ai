package com.tradementor.controller;

import com.tradementor.ai.ChatbotAgentService;
import com.tradementor.dto.ChatMessageDto;
import com.tradementor.model.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotAgentService chatbotService;

    @PostMapping("/message")
    public ResponseEntity<Map<String, String>> sendMessage(
            @Valid @RequestBody ChatMessageDto request,
            @AuthenticationPrincipal User user) {
        String response = chatbotService.chat(user, request);
        return ResponseEntity.ok(Map.of("response", response));
    }
}
