package com.tradementor.controller;

import com.tradementor.model.User;
import com.tradementor.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    // Create Razorpay order for a certification
    @PostMapping("/create-order")
    public ResponseEntity<Map<String, Object>> createOrder(
            @RequestBody Map<String, Long> body,
            @AuthenticationPrincipal User user) {
        Long certificationId = body.get("certificationId");
        return ResponseEntity.ok(paymentService.createOrder(certificationId, user));
    }

    // Verify payment and unlock certification
    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(paymentService.verifyAndUnlock(
            body.get("razorpayOrderId"),
            body.get("razorpayPaymentId"),
            body.get("razorpaySignature"),
            user
        ));
    }

    // Get payment config (key id + price)
    @GetMapping("/config")
    public ResponseEntity<Map<String, Object>> getConfig() {
        return ResponseEntity.ok(Map.of(
            "keyId", paymentService.getKeyId(),
            "amount", paymentService.getCertificationPrice(),
            "currency", "INR"
        ));
    }
}
