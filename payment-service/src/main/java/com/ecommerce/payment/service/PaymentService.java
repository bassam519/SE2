package com.ecommerce.payment.service;

import com.ecommerce.payment.client.NotificationClient;
import com.ecommerce.payment.client.NotificationRequest;
import com.ecommerce.payment.client.OrderClient;
import com.ecommerce.payment.client.OrderDto;
import com.ecommerce.payment.dto.PaymentRequest;
import com.ecommerce.payment.entity.Payment;
import com.ecommerce.payment.entity.PaymentStatus;
import com.ecommerce.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

import com.ecommerce.payment.ocl.OclEvaluator;
import com.ecommerce.payment.ocl.OclConstraintViolationException;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderClient orderClient;
    private final NotificationClient notificationClient;
    private final OclEvaluator oclEvaluator;

    @Transactional
    public Payment processPayment(Long userId, PaymentRequest req) {
        // Validate order
        OrderDto.OrderData order = orderClient.getOrder(req.getOrderId(), userId, "USER").getData();
        if (!order.getUserId().equals(userId))
            throw new RuntimeException("Order does not belong to this user");
        if (!"PENDING".equals(order.getStatus()))
            throw new RuntimeException("Order is not in PENDING state");
        if (paymentRepository.findByOrderId(req.getOrderId()).isPresent())
            throw new RuntimeException("Payment already processed for this order");

        // Simulate payment processing (always succeeds)
        PaymentStatus status = PaymentStatus.COMPLETED;
        Payment payment = Payment.builder()
                .orderId(req.getOrderId()).userId(userId)
                .amount(order.getTotalPrice()).method(req.getMethod())
                .status(status).build();

        // Evaluate OCL Constraints
        oclEvaluator.evaluate(payment);

        payment = paymentRepository.save(payment);

        // Update order status
        try {
            orderClient.updateOrderStatus(req.getOrderId(), Map.of("status", "PROCESSING"), "ADMIN");
        } catch (Exception e) {
            log.warn("Failed to update order status: {}", e.getMessage());
        }

        // Send notification
        try {
            notificationClient.sendNotification(NotificationRequest.builder()
                    .userId(userId)
                    .message("Payment of $" + order.getTotalPrice() + " for order #" + req.getOrderId() + " completed!")
                    .type("PAYMENT_COMPLETED").build());
        } catch (Exception e) {
            log.warn("Notification failed: {}", e.getMessage());
        }

        log.info("AUDIT: Payment #{} COMPLETED for order #{}, amount={}", payment.getId(), req.getOrderId(), order.getTotalPrice());
        return payment;
    }

    public List<Payment> getMyPayments(Long userId) {
        return paymentRepository.findByUserId(userId);
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }
}
