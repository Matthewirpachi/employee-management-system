package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.PasswordUpdateRequest;
import com.example.demo.dto.ProfileUpdateRequest;
import com.example.demo.entity.User;
import java.util.List;

public interface UserService {
    User registerUser(User user);
    AuthResponse loginUser(String email, String password);
    User getProfile(String email);
    User updateProfile(String email, ProfileUpdateRequest request);
    void updatePassword(String email, PasswordUpdateRequest request);
    User addUser(User user);
    User getUserById(Long id);
    User updateUser(Long id, User user);
    List<User> getAllUsers();
    List<User> getSubAdmins();
    User approveSubAdmin(Long id);
    User disapproveSubAdmin(Long id);
    void deleteUser(Long id);
}
