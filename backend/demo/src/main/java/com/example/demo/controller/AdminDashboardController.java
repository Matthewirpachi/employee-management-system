package com.example.demo.controller;

import com.example.demo.dto.AdminAnalyticsResponse;
import com.example.demo.dto.AdminDashboardStats;
import com.example.demo.entity.AttendanceStatus;
import com.example.demo.entity.LeaveRequest.Status;
import com.example.demo.repository.AttendanceRepository;
import com.example.demo.repository.LeaveRepository;
import com.example.demo.repository.PayrollRepository;
import com.example.demo.repository.UserRepository;
import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {

    private final UserRepository userRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final PayrollRepository payrollRepository;

    public AdminDashboardController(
            UserRepository userRepository,
            AttendanceRepository attendanceRepository,
            LeaveRepository leaveRepository,
            PayrollRepository payrollRepository) {
        this.userRepository = userRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRepository = leaveRepository;
        this.payrollRepository = payrollRepository;
    }

    @GetMapping("/stats")
    public AdminDashboardStats getStats() {
        LocalDate today = LocalDate.now();
        long totalEmployees = userRepository.countByRoleIgnoreCase("EMPLOYEE");
        long presentToday = attendanceRepository.countByDateAndStatusIn(
                today,
                List.of(
                        AttendanceStatus.PRESENT,
                        AttendanceStatus.LATE,
                        AttendanceStatus.HALF_DAY));
        long absentToday = attendanceRepository.countByDateAndStatus(
                today, AttendanceStatus.ABSENT);
        long pendingLeaves = leaveRepository.countByStatus(Status.PENDING);
        double monthlyPayroll = payrollRepository
                .sumNetSalaryByMonthAndYear(today.getMonthValue(), today.getYear());

        return new AdminDashboardStats(
                totalEmployees,
                presentToday,
                absentToday,
                pendingLeaves,
                monthlyPayroll);
    }

    @GetMapping("/analytics")
    public AdminAnalyticsResponse getAnalytics() {
        int year = LocalDate.now().getYear();

        Map<Integer, EnumMap<AttendanceStatus, Long>> attendanceByMonth = new LinkedHashMap<>();
        Map<Integer, Double> payrollByMonth = new LinkedHashMap<>();

        for (int month = 1; month <= 12; month++) {
            attendanceByMonth.put(month, new EnumMap<>(AttendanceStatus.class));
            payrollByMonth.put(month, 0.0);
        }

        for (Object[] row : attendanceRepository.countAttendanceByMonthAndStatus(year)) {
            Integer month = ((Number) row[0]).intValue();
            AttendanceStatus status = (AttendanceStatus) row[1];
            Long count = (Long) row[2];
            attendanceByMonth.get(month).put(status, count);
        }

        for (Object[] row : payrollRepository.sumNetSalaryByMonth(year)) {
            Integer month = ((Number) row[0]).intValue();
            Double amount = ((Number) row[1]).doubleValue();
            payrollByMonth.put(month, amount);
        }

        List<AdminAnalyticsResponse.AttendanceTrend> attendanceTrends =
                attendanceByMonth.entrySet().stream()
                        .map(entry -> {
                            EnumMap<AttendanceStatus, Long> statuses = entry.getValue();
                            return new AdminAnalyticsResponse.AttendanceTrend(
                                    monthName(entry.getKey()),
                                    statuses.getOrDefault(AttendanceStatus.PRESENT, 0L),
                                    statuses.getOrDefault(AttendanceStatus.ABSENT, 0L),
                                    statuses.getOrDefault(AttendanceStatus.LATE, 0L),
                                    statuses.getOrDefault(AttendanceStatus.HALF_DAY, 0L));
                        })
                        .toList();

        List<AdminAnalyticsResponse.NamedCount> employeesByDepartment =
                userRepository.countEmployeesByDepartment().stream()
                        .map(row -> new AdminAnalyticsResponse.NamedCount(
                                String.valueOf(row[0]),
                                (Long) row[1]))
                        .toList();

        List<AdminAnalyticsResponse.MonthlyAmount> monthlyPayrollExpenses =
                payrollByMonth.entrySet().stream()
                        .map(entry -> new AdminAnalyticsResponse.MonthlyAmount(
                                monthName(entry.getKey()),
                                entry.getValue()))
                        .toList();

        Map<Status, Long> leavesByStatus = new EnumMap<>(Status.class);
        for (Status status : Status.values()) {
            leavesByStatus.put(status, 0L);
        }

        for (Object[] row : leaveRepository.countLeavesByStatus()) {
            leavesByStatus.put((Status) row[0], (Long) row[1]);
        }

        List<AdminAnalyticsResponse.NamedCount> leaveStatistics =
                leavesByStatus.entrySet().stream()
                        .map(entry -> new AdminAnalyticsResponse.NamedCount(
                                titleCase(entry.getKey().name()),
                                entry.getValue()))
                        .toList();

        return new AdminAnalyticsResponse(
                attendanceTrends,
                employeesByDepartment,
                monthlyPayrollExpenses,
                leaveStatistics);
    }

    private String monthName(int month) {
        return Month.of(month).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
    }

    private String titleCase(String value) {
        String lowerCase = value.toLowerCase(Locale.ENGLISH);
        return lowerCase.substring(0, 1).toUpperCase(Locale.ENGLISH) + lowerCase.substring(1);
    }
}
