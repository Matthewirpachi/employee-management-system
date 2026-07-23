package com.example.demo.controller;

import com.example.demo.entity.LeaveRequest;
import com.example.demo.entity.LeaveRequest.Status;
import com.example.demo.service.AuditLogService;
import com.example.demo.service.EmailNotificationService;
import com.example.demo.service.LeaveService;
import com.example.demo.service.NotificationService;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin("*")
public class LeaveController {

    private final LeaveService leaveService;
    private final AuditLogService auditLogService;
    private final EmailNotificationService emailNotificationService;
    private final NotificationService notificationService;

    public LeaveController(
            LeaveService leaveService,
            AuditLogService auditLogService,
            EmailNotificationService emailNotificationService,
            NotificationService notificationService) {
        this.leaveService = leaveService;
        this.auditLogService = auditLogService;
        this.emailNotificationService = emailNotificationService;
        this.notificationService = notificationService;
    }

    @PostMapping
    public LeaveRequest applyLeave(
            Authentication authentication,
            @RequestBody LeaveRequest request) {
        LeaveRequest leaveRequest = leaveService.applyLeave(authentication.getName(), request);
        notificationService.notifyAdmins(
                "New leave request",
                leaveRequest.getEmployeeId() + " requested " + leaveRequest.getLeaveType()
                        + " leave from " + leaveRequest.getStartDate()
                        + " to " + leaveRequest.getEndDate() + ".",
                "LEAVE_REQUEST");
        return leaveRequest;
    }

    @GetMapping("/mine")
    public List<LeaveRequest> getMyLeaveHistory(Authentication authentication) {
        return leaveService.getEmployeeLeaveHistory(authentication.getName());
    }

    @GetMapping
    public List<LeaveRequest> getAllRequests() {
        return leaveService.getAllRequests();
    }

    @PutMapping("/{id}/approve")
    public LeaveRequest approveLeave(Authentication authentication, @PathVariable Long id) {
        LeaveRequest leaveRequest = leaveService.updateStatus(id, Status.APPROVED);
        auditLogService.record(
                "LEAVE_APPROVED",
                authentication.getName(),
                "Approved " + leaveRequest.getLeaveType()
                        + " leave for " + leaveRequest.getEmployeeId());
        emailNotificationService.sendLeaveStatusNotification(leaveRequest);
        notificationService.notifyEmployee(
                leaveRequest.getEmployeeId(),
                "Leave request approved",
                "Your " + leaveRequest.getLeaveType() + " leave request from "
                        + leaveRequest.getStartDate() + " to " + leaveRequest.getEndDate()
                        + " was approved.",
                "LEAVE_APPROVED");

        return leaveRequest;
    }

    @PutMapping("/{id}/reject")
    public LeaveRequest rejectLeave(Authentication authentication, @PathVariable Long id) {
        LeaveRequest leaveRequest = leaveService.updateStatus(id, Status.REJECTED);
        auditLogService.record(
                "LEAVE_REJECTED",
                authentication.getName(),
                "Rejected " + leaveRequest.getLeaveType()
                        + " leave for " + leaveRequest.getEmployeeId());
        emailNotificationService.sendLeaveStatusNotification(leaveRequest);
        notificationService.notifyEmployee(
                leaveRequest.getEmployeeId(),
                "Leave request rejected",
                "Your " + leaveRequest.getLeaveType() + " leave request from "
                        + leaveRequest.getStartDate() + " to " + leaveRequest.getEndDate()
                        + " was rejected.",
                "LEAVE_REJECTED");

        return leaveRequest;
    }
}
