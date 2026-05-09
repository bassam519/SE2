package com.ecommerce.payment.client;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor
public class OrderDto {
    private boolean success;
    private String message;
    private OrderData data;

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class OrderData {
        private Long id;
        private Long userId;
        private BigDecimal totalPrice;
        private String status;
        private LocalDateTime createdAt;
    }
}
