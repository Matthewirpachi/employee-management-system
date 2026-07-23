package com.example.demo.controller;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.PasswordUpdateRequest;
import com.example.demo.dto.ProfileUpdateRequest;
import com.example.demo.dto.UserResponse;
import com.example.demo.entity.User;
import com.example.demo.service.AuditLogService;
import com.example.demo.service.NotificationService;
import com.example.demo.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin("*")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private NotificationService notificationService;

    @PostMapping("/register")
    public UserResponse registerUser(@RequestBody User user) {
        return UserResponse.fromUser(userService.registerUser(user));
    }

    @PostMapping("/login")
    public AuthResponse loginUser(@RequestBody LoginRequest request) {
        return userService.loginUser(request.getEmail(), request.getPassword());
    }

    @GetMapping("/profile")
    public UserResponse getProfile(Authentication authentication) {
        String email = authentication.getName();
        return UserResponse.fromUser(userService.getProfile(email));
    }

    @PutMapping("/profile")
    public UserResponse updateProfile(
            Authentication authentication,
            @RequestBody ProfileUpdateRequest request) {
        User updatedUser = userService.updateProfile(authentication.getName(), request);
        notificationService.notifyAdmins(
                "Employee profile updated",
                updatedUser.getFullName() + " (" + updatedUser.getEmployeeId()
                        + ") updated their profile.",
                "PROFILE_UPDATED");
        return UserResponse.fromUser(updatedUser);
    }

    @PutMapping("/profile/password")
    public Map<String, String> updatePassword(
            Authentication authentication,
            @RequestBody PasswordUpdateRequest request) {
        userService.updatePassword(authentication.getName(), request);
        User employee = userService.getProfile(authentication.getName());
        notificationService.notifyAdmins(
                "Employee password updated",
                employee.getFullName() + " (" + employee.getEmployeeId()
                        + ") updated their account password.",
                "PROFILE_UPDATED");
        return Map.of("message", "Password updated successfully");
    }

    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers().stream()
                .map(UserResponse::fromUser)
                .toList();
    }

    @GetMapping("/sub-admins")
    public List<UserResponse> getSubAdmins() {
        return userService.getSubAdmins().stream()
                .map(UserResponse::fromUser)
                .toList();
    }

    @PutMapping("/sub-admins/{id}/approve")
    public UserResponse approveSubAdmin(Authentication authentication, @PathVariable Long id) {
        User updatedUser = userService.approveSubAdmin(id);
        auditLogService.record(
                "SUB_ADMIN_APPROVED",
                authentication.getName(),
                "Approved sub-admin " + updatedUser.getFullName()
                        + " (" + updatedUser.getEmployeeId() + ")");
        return UserResponse.fromUser(updatedUser);
    }

    @PutMapping("/sub-admins/{id}/disapprove")
    public UserResponse disapproveSubAdmin(Authentication authentication, @PathVariable Long id) {
        User updatedUser = userService.disapproveSubAdmin(id);
        auditLogService.record(
                "SUB_ADMIN_DISAPPROVED",
                authentication.getName(),
                "Disapproved sub-admin " + updatedUser.getFullName()
                        + " (" + updatedUser.getEmployeeId() + ")");
        return UserResponse.fromUser(updatedUser);
    }

    @PostMapping
    public UserResponse addUser(Authentication authentication, @RequestBody User user) {
        requireAdminForSubAdmin(authentication, user);
        User createdUser = userService.addUser(user);
        auditLogService.record(
                "EMPLOYEE_CREATED",
                authentication.getName(),
                "Created employee " + createdUser.getFullName()
                        + " (" + createdUser.getEmployeeId() + ")");

        return UserResponse.fromUser(createdUser);
    }

    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        return UserResponse.fromUser(userService.getUserById(id));
    }

    @PutMapping("/{id}")
    public UserResponse updateUser(Authentication authentication, @PathVariable Long id, @RequestBody User user) {
        User existingUser = userService.getUserById(id);
        requireAdminForSubAdmin(authentication, existingUser);
        requireAdminForSubAdmin(authentication, user);
        return UserResponse.fromUser(userService.updateUser(id, user));
    }

    @DeleteMapping("/{id}")
    public String deleteUser(Authentication authentication, @PathVariable Long id) {
        User user = userService.getUserById(id);
        requireAdminForSubAdmin(authentication, user);
        userService.deleteUser(id);
        auditLogService.record(
                "EMPLOYEE_DELETED",
                authentication.getName(),
                "Deleted employee " + user.getFullName()
                        + " (" + user.getEmployeeId() + ")");
        return "User deleted successfully";
    }

    @DeleteMapping("/sub-admins/{id}")
    public String deleteSubAdmin(Authentication authentication, @PathVariable Long id) {
        User user = userService.getUserById(id);
        requireAdminForSubAdmin(authentication, user);
        userService.deleteUser(id);
        auditLogService.record(
                "SUB_ADMIN_DELETED",
                authentication.getName(),
                "Deleted sub-admin " + user.getFullName()
                        + " (" + user.getEmployeeId() + ")");
        return "Sub-admin deleted successfully";
    }

    private void requireAdminForSubAdmin(Authentication authentication, User user) {
        String role = normalizeRole(user.getRole());
        if (!"SUB_ADMIN".equals(role) || isAdmin(authentication)) {
            return;
        }

        throw new RuntimeException("Only admins can manage sub-admins");
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication != null
                && authentication.getAuthorities().stream()
                        .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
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
}
