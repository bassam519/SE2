package com.ecommerce.user.service;

import com.ecommerce.user.dto.AddressRequest;
import com.ecommerce.user.dto.UpdateProfileRequest;
import com.ecommerce.user.dto.UserDto;
import com.ecommerce.user.entity.Address;
import com.ecommerce.user.entity.UserProfile;
import com.ecommerce.user.repository.AddressRepository;
import com.ecommerce.user.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserProfileRepository profileRepository;
    private final AddressRepository addressRepository;

    public UserProfile getProfile(Long userId) {
        return profileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User profile not found"));
    }

    @Transactional
    public UserProfile updateProfile(Long userId, UpdateProfileRequest req) {
        UserProfile profile = profileRepository.findById(userId)
                .orElseGet(() -> {
                    String email = jdbcTemplate.queryForObject(
                            "SELECT email FROM auth_db.user_credentials WHERE id = ?",
                            String.class, userId);
                    return UserProfile.builder()
                            .id(userId)
                            .email(email)
                            .isActive(true)
                            .build();
                });
        profile.setFullName(req.getFullName());
        profile.setPhone(req.getPhone());
        return profileRepository.save(profile);
    }

    @Transactional
    public UserProfile createProfile(Long userId, String email, String fullName, String phone) {
        if (profileRepository.existsById(userId)) return profileRepository.findById(userId).get();
        return profileRepository.save(UserProfile.builder()
                .id(userId).email(email).fullName(fullName).phone(phone).isActive(true).build());
    }

    public List<Address> getAddresses(Long userId) {
        return addressRepository.findByUserId(userId);
    }

    @Transactional
    public Address addAddress(Long userId, AddressRequest req) {
        if (Boolean.TRUE.equals(req.getIsDefault())) {
            addressRepository.findByUserId(userId).forEach(a -> {
                a.setIsDefault(false);
                addressRepository.save(a);
            });
        }
        return addressRepository.save(Address.builder()
                .userId(userId).city(req.getCity()).street(req.getStreet())
                .building(req.getBuilding()).zipCode(req.getZipCode())
                .isDefault(req.getIsDefault()).build());
    }

    @Transactional
    public void deleteAddress(Long id, Long userId) {
        addressRepository.deleteByIdAndUserId(id, userId);
    }

    public List<UserDto> getAllUsers() {
        return profileRepository.findAll().stream().map(profile -> {
            String role = "USER";
            try {
                role = jdbcTemplate.queryForObject(
                        "SELECT role FROM auth_db.user_credentials WHERE id = ?",
                        String.class, profile.getId());
            } catch (Exception ignored) {}
            return UserDto.builder()
                    .id(profile.getId())
                    .fullName(profile.getFullName())
                    .email(profile.getEmail())
                    .phone(profile.getPhone())
                    .isActive(profile.getIsActive())
                    .role(role)
                    .createdAt(profile.getCreatedAt())
                    .build();
        }).collect(Collectors.toList());
    }

    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @Transactional
    public UserProfile banUser(Long userId) {
        // Prevent banning ADMIN accounts
        String role = jdbcTemplate.queryForObject(
                "SELECT role FROM auth_db.user_credentials WHERE id = ?",
                String.class, userId);
        if ("ADMIN".equals(role)) {
            throw new RuntimeException("Cannot ban an ADMIN account");
        }
        UserProfile p = profileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        p.setIsActive(false);
        profileRepository.save(p);
        jdbcTemplate.update("UPDATE auth_db.user_credentials SET is_active = false WHERE id = ?", userId);
        return p;
    }

    @Transactional
    public UserProfile unbanUser(Long userId) {
        UserProfile p = profileRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        p.setIsActive(true);
        profileRepository.save(p);
        jdbcTemplate.update("UPDATE auth_db.user_credentials SET is_active = true WHERE id = ?", userId);
        return p;
    }
}
