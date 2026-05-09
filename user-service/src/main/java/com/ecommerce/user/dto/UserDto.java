package com.ecommerce.user.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class UserDto {
    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private Boolean isActive;
    private String role;
    private LocalDateTime createdAt;
}
