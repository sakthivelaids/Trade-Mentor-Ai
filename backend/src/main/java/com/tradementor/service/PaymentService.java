package com.tradementor.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.tradementor.exception.BadRequestException;
import com.tradementor.exception.ResourceNotFoundException;
import com.tradementor.model.Certification;
import com.tradementor.model.PaymentOrder;
import com.tradementor.model.User;
import com.tradementor.repository.CertificationRepository;
import com.tradementor.repository.PaymentOrderRepository;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
public class PaymentService {

    private final PaymentOrderRepository paymentOrderRepository;
    private final CertificationRepository certificationRepository;

    @Value("${razorpay.key-id:rzp_test_demo}")
    private String keyId;

    @Value("${razorpay.key-secret:demosecret}")
    private String keySecret;

    @Value("${razorpay.certification-price:49900}")
    private int certificationPrice;

    public PaymentService(PaymentOrderRepository paymentOrderRepository,
                          CertificationRepository certificationRepository) {
        this.paymentOrderRepository = paymentOrderRepository;
        this.certificationRepository = certificationRepository;
    }

    @Transactional
    public Map<String, Object> createOrder(Long certificationId, User user) {
        Certification cert = certificationRepository.findById(certificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Certification not found"));

        if (!cert.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Certification does not belong to this user");
        }
        if (cert.getStatus() == Certification.Status.AWARDED) {
            throw new BadRequestException("Certification already awarded");
        }

        try {
            RazorpayClient client = new RazorpayClient(keyId, keySecret);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", certificationPrice);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "cert_" + certificationId + "_" + user.getId());
            orderRequest.put("payment_capture", 1);

            JSONObject notes = new JSONObject();
            notes.put("certification", cert.getCertificationName());
            notes.put("user", user.getEmail());
            orderRequest.put("notes", notes);

            Order razorpayOrder = client.orders.create(orderRequest);

            PaymentOrder paymentOrder = PaymentOrder.builder()
                .user(user)
                .certification(cert)
                .razorpayOrderId(razorpayOrder.get("id"))
                .amount(certificationPrice)
                .currency("INR")
                .status("CREATED")
                .build();
            paymentOrderRepository.save(paymentOrder);

            Map<String, Object> response = new HashMap<>();
            response.put("orderId", razorpayOrder.get("id"));
            response.put("amount", certificationPrice);
            response.put("currency", "INR");
            response.put("keyId", keyId);
            response.put("certificationName", cert.getCertificationName());
            response.put("userName", user.getFullName());
            response.put("userEmail", user.getEmail());
            return response;

        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed", e);
            throw new BadRequestException("Payment initialization failed: " + e.getMessage());
        }
    }

    @Transactional
    public Map<String, Object> verifyAndUnlock(String razorpayOrderId,
                                                String razorpayPaymentId,
                                                String razorpaySignature,
                                                User user) {
        PaymentOrder order = paymentOrderRepository.findByRazorpayOrderId(razorpayOrderId)
            .orElseThrow(() -> new ResourceNotFoundException("Payment order not found"));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Payment order does not belong to this user");
        }

        // Verify signature
        boolean isValid = verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
        if (!isValid) {
            order.setStatus("FAILED");
            paymentOrderRepository.save(order);
            throw new BadRequestException("Payment verification failed - invalid signature");
        }

        // Update payment order
        order.setRazorpayPaymentId(razorpayPaymentId);
        order.setRazorpaySignature(razorpaySignature);
        order.setStatus("PAID");
        paymentOrderRepository.save(order);

        // Unlock certification
        Certification cert = order.getCertification();
        cert.setStatus(Certification.Status.AWARDED);
        cert.setAwardedDate(LocalDateTime.now());
        certificationRepository.save(cert);

        log.info("Certification '{}' unlocked for user {} after payment {}",
            cert.getCertificationName(), user.getEmail(), razorpayPaymentId);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("certificationName", cert.getCertificationName());
        response.put("message", "Certification unlocked successfully!");
        response.put("paymentId", razorpayPaymentId);
        return response;
    }

    private boolean verifySignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(
                keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKey);
            byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString().equals(signature);
        } catch (Exception e) {
            log.error("Signature verification error", e);
            return false;
        }
    }

    public int getCertificationPrice() { return certificationPrice; }
    public String getKeyId() { return keyId; }
}
