package com.tradementor.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Async
    public void sendVerificationEmail(String to, String token, String firstName) {
        log.info("=== VERIFICATION EMAIL (not sent - no SMTP configured) ===");
        log.info("To: {} | Link: {}/verify-email?token={}", to, frontendUrl, token);
    }

    @Async
    public void sendPasswordResetEmail(String to, String token, String firstName) {
        log.info("=== PASSWORD RESET EMAIL (not sent - no SMTP configured) ===");
        log.info("To: {} | Link: {}/reset-password?token={}", to, frontendUrl, token);
    }
}
