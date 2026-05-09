package com.ecommerce.order.service;

import com.ecommerce.order.client.NotificationClient;
import com.ecommerce.order.client.NotificationRequest;
import com.ecommerce.order.client.ProductClient;
import com.ecommerce.order.client.ProductDto;
import com.ecommerce.order.dto.CartItemRequest;
import com.ecommerce.order.dto.CartResponse;
import com.ecommerce.order.dto.OrderResponse;
import com.ecommerce.order.entity.*;
import com.ecommerce.order.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductClient productClient;
    private final NotificationClient notificationClient;

    // ─── Cart ───────────────────────────────────────────────────────
    public CartResponse getCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        return buildCartResponse(cart, items);
    }

    @Transactional
    public CartResponse addItem(Long userId, CartItemRequest req) {
        Cart cart = getOrCreateCart(userId);
        // Validate product exists and has stock
        ProductDto.ProductData product = productClient.getProduct(req.getProductId()).getData();
        if (product.getStock() < req.getQuantity()) throw new RuntimeException("Insufficient stock");

        CartItem existing = cartItemRepository.findByCartIdAndProductId(cart.getId(), req.getProductId())
                .orElse(null);
        if (existing != null) {
            existing.setQuantity(existing.getQuantity() + req.getQuantity());
            cartItemRepository.save(existing);
        } else {
            cartItemRepository.save(CartItem.builder()
                    .cartId(cart.getId()).productId(req.getProductId())
                    .quantity(req.getQuantity()).price(product.getPrice()).build());
        }
        return getCart(userId);
    }

    @Transactional
    public CartResponse updateItem(Long userId, Long itemId, Integer quantity) {
        Cart cart = getOrCreateCart(userId);
        CartItem item = cartItemRepository.findById(itemId)
                .filter(i -> i.getCartId().equals(cart.getId()))
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        // Validate stock
        ProductDto.ProductData product = productClient.getProduct(item.getProductId()).getData();
        if (product.getStock() < quantity) {
            throw new RuntimeException("Insufficient stock. Only " + product.getStock() + " left.");
        }

        item.setQuantity(quantity);
        cartItemRepository.save(item);
        return getCart(userId);
    }

    @Transactional
    public CartResponse removeItem(Long userId, Long itemId) {
        Cart cart = getOrCreateCart(userId);
        cartItemRepository.findById(itemId)
                .filter(i -> i.getCartId().equals(cart.getId()))
                .ifPresent(cartItemRepository::delete);
        return getCart(userId);
    }

    // ─── Orders ─────────────────────────────────────────────────────
    @Transactional
    public OrderResponse checkout(Long userId) {
        Cart cart = getOrCreateCart(userId);
        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        if (items.isEmpty()) throw new RuntimeException("Cart is empty");

        // Reduce stock via Feign
        items.forEach(item -> productClient.reduceStock(item.getProductId(), item.getQuantity()));

        BigDecimal total = items.stream()
                .map(i -> i.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = orderRepository.save(Order.builder()
                .userId(userId).totalPrice(total).status(OrderStatus.PENDING).build());

        List<OrderItem> orderItems = items.stream().map(i -> OrderItem.builder()
                .orderId(order.getId()).productId(i.getProductId())
                .quantity(i.getQuantity()).price(i.getPrice()).build())
                .collect(Collectors.toList());
        orderItemRepository.saveAll(orderItems);

        // Clear cart
        cartItemRepository.deleteByCartId(cart.getId());

        // Send notification
        try {
            notificationClient.sendNotification(NotificationRequest.builder()
                    .userId(userId).message("Your order #" + order.getId() + " has been placed successfully!")
                    .type("ORDER_PLACED").build());
        } catch (Exception e) {
            log.warn("Failed to send notification: {}", e.getMessage());
        }

        log.info("AUDIT: Order #{} created for userId={}, total={}", order.getId(), userId, total);
        return buildOrderResponse(order, orderItems);
    }

    public List<OrderResponse> getMyOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(o -> buildOrderResponse(o, orderItemRepository.findByOrderId(o.getId())))
                .collect(Collectors.toList());
    }

    public OrderResponse getOrder(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .filter(o -> o.getUserId().equals(userId))
                .orElseThrow(() -> new RuntimeException("Order not found"));
        return buildOrderResponse(order, orderItemRepository.findByOrderId(orderId));
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .filter(o -> o.getUserId().equals(userId))
                .orElseThrow(() -> new RuntimeException("Order not found"));
        if (order.getStatus() != OrderStatus.PENDING)
            throw new RuntimeException("Only PENDING orders can be cancelled");
        order.setStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);
        
        // Restore stock
        List<OrderItem> items = orderItemRepository.findByOrderId(orderId);
        items.forEach(item -> productClient.reduceStock(item.getProductId(), -item.getQuantity()));
        
        return buildOrderResponse(order, items);
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(o -> buildOrderResponse(o, orderItemRepository.findByOrderId(o.getId())))
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        // Restore stock if admin cancels the order
        if (OrderStatus.valueOf(status) == OrderStatus.CANCELLED && order.getStatus() != OrderStatus.CANCELLED) {
            List<OrderItem> items = orderItemRepository.findByOrderId(orderId);
            items.forEach(item -> productClient.reduceStock(item.getProductId(), -item.getQuantity()));
        }
        
        order.setStatus(OrderStatus.valueOf(status));
        orderRepository.save(order);
        // Notify user
        try {
            notificationClient.sendNotification(NotificationRequest.builder()
                    .userId(order.getUserId())
                    .message("Your order #" + orderId + " status updated to: " + status)
                    .type("ORDER_" + status).build());
        } catch (Exception e) {
            log.warn("Notification failed: {}", e.getMessage());
        }
        return buildOrderResponse(order, orderItemRepository.findByOrderId(orderId));
    }

    // ─── Helpers ────────────────────────────────────────────────────
    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> cartRepository.save(Cart.builder().userId(userId).build()));
    }

    private CartResponse buildCartResponse(Cart cart, List<CartItem> items) {
        BigDecimal total = items.stream()
                .map(i -> i.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        List<CartResponse.CartItemResponse> itemResponses = items.stream()
                .map(i -> CartResponse.CartItemResponse.builder()
                        .id(i.getId()).productId(i.getProductId()).quantity(i.getQuantity())
                        .price(i.getPrice()).subtotal(i.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                        .build()).collect(Collectors.toList());
        return CartResponse.builder().cartId(cart.getId()).items(itemResponses).total(total).build();
    }

    private OrderResponse buildOrderResponse(Order order, List<OrderItem> items) {
        return OrderResponse.builder()
                .id(order.getId()).userId(order.getUserId())
                .totalPrice(order.getTotalPrice()).status(order.getStatus().name())
                .createdAt(order.getCreatedAt())
                .items(items.stream().map(i -> OrderResponse.OrderItemResponse.builder()
                        .id(i.getId()).productId(i.getProductId())
                        .quantity(i.getQuantity()).price(i.getPrice()).build())
                        .collect(Collectors.toList()))
                .build();
    }
}
