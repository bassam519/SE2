package com.ecommerce.payment.client;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class NotificationRequest {
    private Long userId;
    private String message;
    private String type;
}
