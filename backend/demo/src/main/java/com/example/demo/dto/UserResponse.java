package com.example.demo.dto;

import com.example.demo.entity.User;

public class UserResponse {

    private Long id;
    private String employeeId;
    private String fullName;
    private String email;
    private String role;
    private String department;
    private String phone;
    private String address;
    private Boolean approved;

    public UserResponse(
            Long id,
            String employeeId,
            String fullName,
            String email,
            String role,
            String department,
            String phone,
            String address,
            Boolean approved) {
        this.id = id;
        this.employeeId = employeeId;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.department = department;
        this.phone = phone;
        this.address = address;
        this.approved = approved == null || approved;
    }

    public static UserResponse fromUser(User user) {
        return new UserResponse(
                user.getId(),
                user.getEmployeeId(),
                user.getFullName(),
                user.getEmail(),
                normalizeRole(user.getRole()),
                user.getDepartment(),
                user.getPhone(),
                user.getAddress(),
                user.getApproved()
        );
    }

    public Long getId() {
        return id;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public String getDepartment() {
        return department;
    }

    public String getPhone() {
        return phone;
    }

    public String getAddress() {
        return address;
    }

    public Boolean getApproved() {
        return approved;
    }

    private static String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return "EMPLOYEE";
        }

        String normalizedRole = role.trim().toUpperCase();
        return normalizedRole.startsWith("ROLE_")
                ? normalizedRole.substring("ROLE_".length())
                : normalizedRole;
    }
}
