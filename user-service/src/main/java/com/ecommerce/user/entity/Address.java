package com.ecommerce.user.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "addresses")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Address {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long userId;
    private String city;
    private String street;
    private String building;
    private String zipCode;
    private Boolean isDefault = false;
}
