package com.ecommerce.payment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentRequest {
    @NotNull private Long orderId;
    @NotBlank private String method; // CREDIT_CARD, DEBIT_CARD, CASH
}
