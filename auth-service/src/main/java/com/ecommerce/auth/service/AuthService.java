package com.ecommerce.auth.service;

import com.ecommerce.auth.dto.AuthResponse;
import com.ecommerce.auth.dto.LoginRequest;
import com.ecommerce.auth.dto.RegisterRequest;
import com.ecommerce.auth.entity.Role;
import com.ecommerce.auth.entity.UserCredential;
import com.ecommerce.auth.exception.AuthException;
import com.ecommerce.auth.repository.UserCredentialRepository;
import com.ecommerce.auth.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j // log automatic
public class AuthService {

    private final UserCredentialRepository userCredentialRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    // Register Service
    @Transactional // acid
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().toLowerCase();
        if (userCredentialRepository.existsByEmail(email)) {
            throw new AuthException("Email already registered: " + email);
        }

        // else not found email
        UserCredential credential = UserCredential.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.CUSTOMER)
                .isActive(true)
                .build();

        // save user data
        credential = userCredentialRepository.save(credential);
        log.info("New user registered with email: {}", email);

        // generate token
        String accessToken = jwtTokenProvider.generateAccessToken(
                credential.getId(), credential.getEmail(), credential.getRole().name());
        String refreshToken = jwtTokenProvider.generateRefreshToken();
        
        credential.setRefreshToken(refreshToken);
        // add refresh token 
        userCredentialRepository.save(credential);

        // Builder pattern -> object
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .userId(credential.getId())
                .email(credential.getEmail())
                .role(credential.getRole().name())
                .build();
    }

    // Login Service
    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().toLowerCase();
        UserCredential credential = userCredentialRepository.findByEmail(email)
                .orElseThrow(() -> new AuthException("Invalid email or password"));

        // check account status (banned or not)
        if (!credential.getIsActive()) {
            throw new AuthException("Account is banned. Please contact support.");
        }

        // check password
        if (!passwordEncoder.matches(request.getPassword(), credential.getPasswordHash())) {
            throw new AuthException("Invalid email or password");
        }

        // data as claims in JWT
        String accessToken = jwtTokenProvider.generateAccessToken(
                credential.getId(), credential.getEmail(), credential.getRole().name());
        String refreshToken = jwtTokenProvider.generateRefreshToken();

        credential.setRefreshToken(refreshToken);
        userCredentialRepository.save(credential);

        log.info("User logged in: {}", request.getEmail());

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .userId(credential.getId())
                .email(credential.getEmail())
                .role(credential.getRole().name())
                .build();
    }

    // Refresh Token service
    @Transactional
    public AuthResponse refreshToken(String refreshToken) {
        UserCredential credential = userCredentialRepository.findByRefreshToken(refreshToken)
                .orElseThrow(() -> new AuthException("Invalid refresh token"));

        // if banned
        if (!credential.getIsActive()) {
            throw new AuthException("Account is banned.");
        }

        String newAccessToken = jwtTokenProvider.generateAccessToken(
                credential.getId(), credential.getEmail(), credential.getRole().name());
        String newRefreshToken = jwtTokenProvider.generateRefreshToken();

        credential.setRefreshToken(newRefreshToken);
        userCredentialRepository.save(credential);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .userId(credential.getId())
                .email(credential.getEmail())
                .role(credential.getRole().name())
                .build();
    }

    // Logout service
    @Transactional
    public void logout(String refreshToken) {
        userCredentialRepository.findByRefreshToken(refreshToken)
                .ifPresent(cred -> {
                    cred.setRefreshToken(null);
                    userCredentialRepository.save(cred);
                    log.info("User logged out: {}", cred.getEmail());
                });
    }
}
