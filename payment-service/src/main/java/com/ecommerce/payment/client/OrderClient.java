package com.ecommerce.payment.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "order-service")
public interface OrderClient {
    @GetMapping("/orders/{id}")
    OrderDto getOrder(@PathVariable Long id, @RequestHeader("X-User-Id") Long userId, @RequestHeader("X-User-Role") String role);

    @PutMapping("/admin/orders/{id}/status")
    void updateOrderStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> body,
                           @RequestHeader("X-User-Role") String role);
}
