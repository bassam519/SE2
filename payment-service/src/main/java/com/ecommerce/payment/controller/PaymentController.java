package com.ecommerce.payment.controller;

import com.ecommerce.payment.dto.ApiResponse;
import com.ecommerce.payment.dto.PaymentRequest;
import com.ecommerce.payment.entity.Payment;
import com.ecommerce.payment.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/payments/pay")
    public ResponseEntity<ApiResponse<Payment>> pay(@Valid @RequestBody PaymentRequest req,
                                                     Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success("Payment processed", paymentService.processPayment(userId, req)));
    }

    @GetMapping("/payments/my")
    public ResponseEntity<ApiResponse<List<Payment>>> myPayments(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success("Payments fetched", paymentService.getMyPayments(userId)));
    }

    @GetMapping("/admin/payments")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Payment>>> allPayments() {
        return ResponseEntity.ok(ApiResponse.success("All payments", paymentService.getAllPayments()));
    }
}
