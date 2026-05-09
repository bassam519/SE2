package com.ecommerce.payment.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "notification-service")
public interface NotificationClient {
    @PostMapping("/notifications/internal")
    void sendNotification(@RequestBody NotificationRequest request);
}
