package com.example.demo.service;

import com.example.demo.entity.Notification;
import com.example.demo.entity.User;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public List<Notification> getMine(String email) {
        return notificationRepository.findByRecipientEmailOrderByCreatedAtDesc(email);
    }

    public long countUnread(String email) {
        return notificationRepository.countByRecipientEmailAndReadFalse(email);
    }

    public Notification markRead(String email, Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Notification not found"));

        if (!notification.getRecipientEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Notification access denied");
        }

        notification.setRead(true);
        return notificationRepository.save(notification);
    }

    public void markAllRead(String email) {
        List<Notification> notifications = getMine(email);
        notifications.forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(notifications);
    }

    public void notifyAdmins(String title, String message, String type) {
        userRepository.findByRoleIgnoreCase("ADMIN")
                .forEach(admin -> create(admin.getEmail(), title, message, type));
    }

    public void notifyEmployee(String employeeId, String title, String message, String type) {
        User employee = userRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee account not found"));
        create(employee.getEmail(), title, message, type);
    }

    public void sendAdminMessage(String employeeId, String title, String message) {
        if (title == null || title.isBlank() || message == null || message.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Notification title and message are required");
        }
        notifyEmployee(employeeId, title.trim(), message.trim(), "ADMIN_MESSAGE");
    }

    private Notification create(String recipientEmail, String title, String message, String type) {
        Notification notification = new Notification();
        notification.setRecipientEmail(recipientEmail);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        return notificationRepository.save(notification);
    }
}
