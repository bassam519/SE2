package com.ecommerce.product.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity @Table(name = "product_reviews")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductReview {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long productId;
    @Column(nullable = false)
    private Long userId;
    @Column(nullable = false)
    private Integer rating; // 1-5
    @Column(columnDefinition = "TEXT")
    private String comment;
    @CreationTimestamp
    private LocalDateTime createdAt;
}
