package com.ecommerce.order.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "carts")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Cart {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private Long userId;
}
