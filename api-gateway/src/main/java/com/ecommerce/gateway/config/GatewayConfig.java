package com.ecommerce.gateway.config;

import com.ecommerce.gateway.filter.AuthenticationFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class GatewayConfig {

@Autowired
private AuthenticationFilter authFilter;

@Bean
public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                // Public auth routes
                .route("auth-public", r -> r.path("/auth/**")
                        .uri("lb://auth-service"))

                // Protected user routes
                .route("user-service", r -> r.path("/users/**", "/admin/users/**")
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://user-service"))

                // Product routes (GET public, others protected)
                .route("product-service-public", r -> r.path("/products/**", "/categories/**")
                        .and().method(HttpMethod.GET)
                        .uri("lb://product-service"))

                .route("product-service-protected", r -> r.path("/admin/products/**", "/admin/categories/**")
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://product-service"))

                .route("product-reviews", r -> r.path("/products/*/reviews")
                        .and().method(HttpMethod.POST)
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://product-service"))

                // Order routes
                .route("order-service", r -> r.path("/cart/**", "/orders/**", "/admin/orders/**")
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://order-service"))

                // Payment routes
                .route("payment-service", r -> r.path("/payments/**", "/admin/payments/**")
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://payment-service"))

                // Notification routes
                .route("notification-service", r -> r.path("/notifications/**")
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://notification-service"))

                .build();
}

@Bean
public CorsWebFilter corsWebFilter() {
        CorsConfiguration corsConfig = new CorsConfiguration();
        corsConfig.setAllowedOrigins(List.of("http://localhost:3000", "http://frontend:80"));
        corsConfig.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        corsConfig.setAllowedHeaders(List.of("*"));
        corsConfig.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfig);

        return new CorsWebFilter(source);
}
}
