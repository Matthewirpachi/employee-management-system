package com.example.demo.service;

import com.example.demo.entity.LeaveRequest;
import com.example.demo.entity.Payroll;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger logger = LoggerFactory.getLogger(EmailNotificationService.class);

    private final JavaMailSender mailSender;
    private final UserRepository userRepository;
    private final String fromAddress;

    public EmailNotificationService(
            JavaMailSender mailSender,
            UserRepository userRepository,
            @Value("${app.mail.from:${spring.mail.username:}}") String fromAddress) {
        this.mailSender = mailSender;
        this.userRepository = userRepository;
        this.fromAddress = fromAddress;
    }

    public void sendLeaveStatusNotification(LeaveRequest leaveRequest) {
        userRepository.findByEmployeeId(leaveRequest.getEmployeeId())
                .ifPresent(employee -> send(
                        employee.getEmail(),
                        "Leave request " + leaveRequest.getStatus(),
                        "Hello " + displayName(employee) + ",\n\n"
                                + "Your " + leaveRequest.getLeaveType() + " leave request from "
                                + leaveRequest.getStartDate() + " to " + leaveRequest.getEndDate()
                                + " has been " + leaveRequest.getStatus().name().toLowerCase() + ".\n\n"
                                + "Regards,\nEmployee Management System"));
    }

    public void sendPayrollGeneratedNotification(Payroll payroll) {
        userRepository.findByEmployeeId(payroll.getEmployeeId())
                .ifPresent(employee -> send(
                        employee.getEmail(),
                        "Payroll generated for " + payroll.getMonth() + "/" + payroll.getYear(),
                        "Hello " + displayName(employee) + ",\n\n"
                                + "Your payroll for " + payroll.getMonth() + "/" + payroll.getYear()
                                + " has been generated.\n"
                                + "Net salary: " + valueOrDefault(payroll.getNetSalary()) + "\n\n"
                                + "Regards,\nEmployee Management System"));
    }

    public void sendNewEmployeeRegistrationNotification(User employee) {
        send(
                employee.getEmail(),
                "Welcome to Employee Management System",
                "Hello " + displayName(employee) + ",\n\n"
                        + "Your employee account has been created successfully.\n"
                        + "Employee ID: " + employee.getEmployeeId() + "\n"
                        + "Role: " + employee.getRole() + "\n\n"
                        + "You can now log in to the Employee Management System.\n\n"
                        + "Regards,\nEmployee Management System");
    }

    private void send(String to, String subject, String body) {
        if (to == null || to.isBlank()) {
            logger.warn("Skipping email notification because recipient email is missing");
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);

            if (fromAddress != null && !fromAddress.isBlank()) {
                message.setFrom(fromAddress);
            }

            mailSender.send(message);
        } catch (MailException exception) {
            logger.warn("Email notification could not be sent to {}: {}", to, exception.getMessage());
        }
    }

    private String displayName(User user) {
        return user.getFullName() == null || user.getFullName().isBlank()
                ? "Employee"
                : user.getFullName();
    }

    private String valueOrDefault(Double value) {
        return value == null ? "N/A" : String.format("%.2f", value);
    }
}
