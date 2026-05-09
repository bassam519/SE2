package com.ecommerce.order.controller;

import com.ecommerce.order.dto.*;
import com.ecommerce.order.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping("/cart")
    public ResponseEntity<ApiResponse<CartResponse>> getCart(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Cart fetched", orderService.getCart(userId(auth))));
    }

    @PostMapping("/cart/items")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(@Valid @RequestBody CartItemRequest req, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Item added", orderService.addItem(userId(auth), req)));
    }

    @PutMapping("/cart/items/{id}")
    public ResponseEntity<ApiResponse<CartResponse>> updateItem(@PathVariable Long id,
                                                                 @RequestBody Map<String, Integer> body,
                                                                 Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Item updated",
                orderService.updateItem(userId(auth), id, body.get("quantity"))));
    }

    @DeleteMapping("/cart/items/{id}")
    public ResponseEntity<ApiResponse<CartResponse>> removeItem(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Item removed", orderService.removeItem(userId(auth), id)));
    }

    @PostMapping("/orders/checkout")
    public ResponseEntity<ApiResponse<OrderResponse>> checkout(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Order placed", orderService.checkout(userId(auth))));
    }

    @GetMapping("/orders/my")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> myOrders(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Orders fetched", orderService.getMyOrders(userId(auth))));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrder(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Order fetched", orderService.getOrder(id, userId(auth))));
    }

    @PutMapping("/orders/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelOrder(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Order cancelled", orderService.cancelOrder(id, userId(auth))));
    }

    @GetMapping("/admin/orders")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getAllOrders() {
        return ResponseEntity.ok(ApiResponse.success("All orders", orderService.getAllOrders()));
    }

    @PutMapping("/admin/orders/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateStatus(@PathVariable Long id,
                                                                    @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success("Status updated",
                orderService.updateStatus(id, body.get("status"))));
    }

    private Long userId(Authentication auth) {
        return (Long) auth.getPrincipal();
    }
}
