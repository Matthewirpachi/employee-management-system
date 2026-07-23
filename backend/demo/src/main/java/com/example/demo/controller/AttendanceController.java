package com.example.demo.controller;

import com.example.demo.dto.AttendanceSummaryDTO;
import com.example.demo.entity.Attendance;
import com.example.demo.service.AttendanceService;
import com.example.demo.service.NotificationService;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.UserService;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin("*")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private UserService userService;

    @Autowired
    private NotificationService notificationService;

    @PostMapping("/check-in")
    public Attendance checkIn(Authentication authentication) {
        var employee = userService.getProfile(authentication.getName());
        Attendance attendance = attendanceService.checkIn(employee.getEmployeeId());
        notificationService.notifyAdmins(
                "Employee checked in",
                employee.getFullName() + " (" + employee.getEmployeeId() + ") checked in.",
                "ATTENDANCE");
        return attendance;
    }

    @PostMapping("/check-out")
    public Attendance checkOut(Authentication authentication) {
        var employee = userService.getProfile(authentication.getName());
        Attendance attendance = attendanceService.checkOut(employee.getEmployeeId());
        notificationService.notifyAdmins(
                "Employee checked out",
                employee.getFullName() + " (" + employee.getEmployeeId() + ") checked out.",
                "ATTENDANCE");
        return attendance;
    }

    @GetMapping
    public List<Attendance> getAllAttendance() {
        return attendanceService.getAllAttendance();
    }

    @GetMapping("/mine")
    public List<Attendance> getMyAttendance(Authentication authentication) {
        String employeeId = userService.getProfile(authentication.getName()).getEmployeeId();
        return attendanceService.getAttendanceByEmployeeId(employeeId);
    }

    @GetMapping("/mine/summary/{month}/{year}")
    public AttendanceSummaryDTO getMyMonthlySummary(
        Authentication authentication,
        @PathVariable int month,
        @PathVariable int year) {
        String employeeId = userService.getProfile(authentication.getName()).getEmployeeId();
        return attendanceService.getMonthlySummary(employeeId, month, year);
    }
}
