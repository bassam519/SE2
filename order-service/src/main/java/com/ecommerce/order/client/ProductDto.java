package com.ecommerce.order.client;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor
public class ProductDto {
    private boolean success;
    private String message;
    private ProductData data;

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ProductData {
        private Long id;
        private String name;
        private BigDecimal price;
        private Integer stock;
        private Long categoryId;
        private String categoryName;
        private String imageUrl;
        private LocalDateTime createdAt;
    }
}
