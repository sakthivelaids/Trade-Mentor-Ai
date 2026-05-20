package com.tradementor.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.tradementor.config.OpenAiConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class OpenAiClient {

    private final OkHttpClient httpClient;
    private final OpenAiConfig openAiConfig;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public String chat(List<ChatMessage> messages) {
        return chat(messages, openAiConfig.getMaxTokens(), false);
    }

    public String chat(List<ChatMessage> messages, int maxTokens, boolean jsonMode) {
        try {
            ObjectNode requestBody = objectMapper.createObjectNode();
            requestBody.put("model", openAiConfig.getModel());
            requestBody.put("max_tokens", maxTokens);
            requestBody.put("temperature", openAiConfig.getTemperature());

            if (jsonMode) {
                ObjectNode responseFormat = objectMapper.createObjectNode();
                responseFormat.put("type", "json_object");
                requestBody.set("response_format", responseFormat);
            }

            ArrayNode messagesArray = objectMapper.createArrayNode();
            for (ChatMessage msg : messages) {
                ObjectNode msgNode = objectMapper.createObjectNode();
                msgNode.put("role", msg.role());
                msgNode.put("content", msg.content());
                messagesArray.add(msgNode);
            }
            requestBody.set("messages", messagesArray);

            Request request = new Request.Builder()
                .url(openAiConfig.getBaseUrl() + "/chat/completions")
                .header("Authorization", "Bearer " + openAiConfig.getApiKey())
                .header("Content-Type", "application/json")
                .post(RequestBody.create(
                    objectMapper.writeValueAsString(requestBody),
                    MediaType.parse("application/json")
                ))
                .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    String errorBody = response.body() != null ? response.body().string() : "No body";
                    log.error("OpenAI API error {}: {}", response.code(), errorBody);
                    throw new RuntimeException("OpenAI API error: " + response.code());
                }
                String responseBody = response.body().string();
                JsonNode jsonResponse = objectMapper.readTree(responseBody);
                return jsonResponse.path("choices").get(0).path("message").path("content").asText();
            }
        } catch (IOException e) {
            log.error("Error calling OpenAI API", e);
            throw new RuntimeException("Failed to call OpenAI API: " + e.getMessage());
        }
    }

    public record ChatMessage(String role, String content) {
        public static ChatMessage system(String content) { return new ChatMessage("system", content); }
        public static ChatMessage user(String content) { return new ChatMessage("user", content); }
        public static ChatMessage assistant(String content) { return new ChatMessage("assistant", content); }
    }
}
