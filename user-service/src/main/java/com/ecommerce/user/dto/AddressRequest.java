package com.ecommerce.user.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddressRequest {
    @NotBlank private String city;
    @NotBlank private String street;
    private String building;
    private String zipCode;
    private Boolean isDefault = false;
}
