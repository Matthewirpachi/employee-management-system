package com.example.demo.serviceImpl;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.PasswordUpdateRequest;
import com.example.demo.dto.ProfileUpdateRequest;
import com.example.demo.dto.UserResponse;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import com.example.demo.service.EmailNotificationService;
import com.example.demo.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private EmailNotificationService emailNotificationService;

    @Override
    public User registerUser(User user) {
        String requestedRole = normalizeRole(user.getRole());
        if (!"SUB_ADMIN".equals(requestedRole)) {
            requestedRole = "EMPLOYEE";
        }

        user.setRole(requestedRole);
        user.setApproved(!"SUB_ADMIN".equals(requestedRole));
        return createUser(user);
    }

    @Override
    public User addUser(User user) {
        user.setRole(normalizeRole(user.getRole()));
        user.setApproved(true);

        return createUser(user);
    }

    private User createUser(User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        long count = userRepository.count() + 1;
        String employeeId = String.format("EMP%03d", count);

        user.setEmployeeId(employeeId);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        User savedUser = userRepository.save(user);
        emailNotificationService.sendNewEmployeeRegistrationNotification(savedUser);
        return savedUser;
    }

    @Override
    public AuthResponse loginUser(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean passwordMatches = passwordEncoder.matches(password, user.getPassword());
        boolean legacyPasswordMatches = password.equals(user.getPassword());

        if (!passwordMatches && !legacyPasswordMatches) {
            throw new RuntimeException("Invalid password");
        }

        if ("SUB_ADMIN".equals(normalizeRole(user.getRole())) && !user.isApproved()) {
            throw new RuntimeException("Your sub-admin account is waiting for admin approval");
        }

        if (legacyPasswordMatches) {
            user.setPassword(passwordEncoder.encode(password));
            userRepository.save(user);
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, UserResponse.fromUser(user));
    }

    @Override
    public User getProfile(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Override
    public User updateProfile(String email, ProfileUpdateRequest request) {
        User user = getProfile(email);
        user.setPhone(normalize(request.getPhone()));
        user.setAddress(normalize(request.getAddress()));
        return userRepository.save(user);
    }

    @Override
    public void updatePassword(String email, PasswordUpdateRequest request) {
        User user = getProfile(email);

        if (request.getCurrentPassword() == null
                || !passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            throw new RuntimeException("New password must be at least 8 characters");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Override
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Override
    public User updateUser(Long id, User user) {
        User existingUser = getUserById(id);

        userRepository.findByEmail(user.getEmail())
                .filter(foundUser -> !foundUser.getId().equals(id))
                .ifPresent(foundUser -> {
                    throw new RuntimeException("Email already exists");
                });

        existingUser.setFullName(user.getFullName());
        existingUser.setEmail(user.getEmail());
        existingUser.setDepartment(normalize(user.getDepartment()));

        existingUser.setRole(normalizeRole(user.getRole()));
        if (!"SUB_ADMIN".equals(existingUser.getRole()) || existingUser.getApproved() == null) {
            existingUser.setApproved(true);
        }

        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            existingUser.setPassword(passwordEncoder.encode(user.getPassword()));
        }

        return userRepository.save(existingUser);
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public List<User> getSubAdmins() {
        return userRepository.findByRoleIgnoreCaseOrderByIdDesc("SUB_ADMIN");
    }

    @Override
    public User approveSubAdmin(Long id) {
        User user = getSubAdminById(id);
        user.setApproved(true);
        return userRepository.save(user);
    }

    @Override
    public User disapproveSubAdmin(Long id) {
        User user = getSubAdminById(id);
        user.setApproved(false);
        return userRepository.save(user);
    }

    @Override
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("User not found");
        }

        userRepository.deleteById(id);
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return "EMPLOYEE";
        }

        String normalizedRole = role.trim().toUpperCase();
        return normalizedRole.startsWith("ROLE_")
                ? normalizedRole.substring("ROLE_".length())
                : normalizedRole;
    }

    private User getSubAdminById(Long id) {
        User user = getUserById(id);
        if (!"SUB_ADMIN".equals(normalizeRole(user.getRole()))) {
            throw new RuntimeException("User is not a sub-admin");
        }

        return user;
    }
}
