package com.snapbook.backend.user;

import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public User registerUser(User user) {
        if (user.getName() == null || user.getName().isBlank()) {
            throw new IllegalArgumentException("Full name is required.");
        }
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email address is required.");
        }
        if (user.getPassword() == null || user.getPassword().length() < 4) {
            throw new IllegalArgumentException("Password must be at least 4 characters.");
        }

        String normalizedEmail = user.getEmail().trim().toLowerCase();
        user.setEmail(normalizedEmail);
        user.setName(user.getName().trim());

        Optional<User> existingUser = userRepository.findByEmail(normalizedEmail);
        if (existingUser.isPresent()) {
            throw new IllegalStateException("An account with this email already exists.");
        }

        return userRepository.save(user);
    }

    public User loginUser(LoginRequest loginRequest) {
        if (loginRequest.getEmail() == null || loginRequest.getPassword() == null) {
            throw new IllegalArgumentException("Email and password are required.");
        }

        String normalizedEmail = loginRequest.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalStateException("Invalid email or password."));

        if (!user.getPassword().equals(loginRequest.getPassword())) {
            throw new IllegalStateException("Invalid email or password.");
        }

        return user;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User updateUser(Long id, User updatedData) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new IllegalStateException("User not found with ID: " + id));

        if (updatedData.getName() != null && !updatedData.getName().isBlank()) {
            existing.setName(updatedData.getName().trim());
        }
        if (updatedData.getPhone() != null) {
            existing.setPhone(updatedData.getPhone().trim());
        }
        if (updatedData.getProfilePicUrl() != null) {
            existing.setProfilePicUrl(updatedData.getProfilePicUrl().trim());
        }

        return userRepository.save(existing);
    }
}