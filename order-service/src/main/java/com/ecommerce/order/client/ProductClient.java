package com.ecommerce.order.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "product-service")
public interface ProductClient {

    @GetMapping("/products/{id}")
    ProductDto getProduct(@PathVariable Long id);

    @PutMapping("/products/{id}/reduce-stock")
    void reduceStock(@PathVariable Long id, @RequestParam Integer quantity);
}
