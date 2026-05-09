package com.ecommerce.user.controller;

import com.ecommerce.user.dto.AddressRequest;
import com.ecommerce.user.dto.ApiResponse;
import com.ecommerce.user.dto.UpdateProfileRequest;
import com.ecommerce.user.dto.UserDto;
import com.ecommerce.user.entity.Address;
import com.ecommerce.user.entity.UserProfile;
import com.ecommerce.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/users/me")
    public ResponseEntity<ApiResponse<UserProfile>> getMe(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success("Profile fetched", userService.getProfile(userId)));
    }

    @PutMapping("/users/me")
    public ResponseEntity<ApiResponse<UserProfile>> updateMe(@Valid @RequestBody UpdateProfileRequest req,
                                                              Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success("Profile updated", userService.updateProfile(userId, req)));
    }

    @PostMapping("/users/addresses")
    public ResponseEntity<ApiResponse<Address>> addAddress(@Valid @RequestBody AddressRequest req,
                                                           Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success("Address added", userService.addAddress(userId, req)));
    }

    @GetMapping("/users/addresses")
    public ResponseEntity<ApiResponse<List<Address>>> getAddresses(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success("Addresses fetched", userService.getAddresses(userId)));
    }

    @DeleteMapping("/users/addresses/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(@PathVariable Long id, Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        userService.deleteAddress(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Address deleted", null));
    }

    // Admin endpoints
    @GetMapping("/admin/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success("Users fetched", userService.getAllUsers()));
    }

    @PutMapping("/admin/users/{id}/ban")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserProfile>> banUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("User banned", userService.banUser(id)));
    }

    @PutMapping("/admin/users/{id}/unban")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserProfile>> unbanUser(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("User unbanned", userService.unbanUser(id)));
    }
}
