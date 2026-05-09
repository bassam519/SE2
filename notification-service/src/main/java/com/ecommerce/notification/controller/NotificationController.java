package com.ecommerce.notification.controller;

import com.ecommerce.notification.dto.ApiResponse;
import com.ecommerce.notification.dto.NotificationRequest;
import com.ecommerce.notification.entity.Notification;
import com.ecommerce.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    // Called internally by other services via Feign (no auth needed here — comes from trusted internal network)
    @PostMapping("/notifications/internal")
    public ResponseEntity<Void> createInternal(@RequestBody NotificationRequest req) {
        notificationService.createNotification(req);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/notifications/my")
    public ResponseEntity<ApiResponse<List<Notification>>> getMyNotifications(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success("Notifications fetched",
                notificationService.getMyNotifications(userId)));
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse<Notification>> markRead(@PathVariable Long id, Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success("Marked as read",
                notificationService.markAsRead(id, userId)));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<ApiResponse<Long>> unreadCount(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success("Unread count",
                notificationService.getUnreadCount(userId)));
    }
}
