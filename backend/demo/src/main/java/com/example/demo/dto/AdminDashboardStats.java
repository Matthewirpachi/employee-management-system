package com.example.demo.dto;

public class AdminDashboardStats {

    private final long totalEmployees;
    private final long presentToday;
    private final long absentToday;
    private final long pendingLeaveRequests;
    private final double totalPayrollThisMonth;

    public AdminDashboardStats(
            long totalEmployees,
            long presentToday,
            long absentToday,
            long pendingLeaveRequests,
            double totalPayrollThisMonth) {
        this.totalEmployees = totalEmployees;
        this.presentToday = presentToday;
        this.absentToday = absentToday;
        this.pendingLeaveRequests = pendingLeaveRequests;
        this.totalPayrollThisMonth = totalPayrollThisMonth;
    }

    public long getTotalEmployees() {
        return totalEmployees;
    }

    public long getPresentToday() {
        return presentToday;
    }

    public long getAbsentToday() {
        return absentToday;
    }

    public long getPendingLeaveRequests() {
        return pendingLeaveRequests;
    }

    public double getTotalPayrollThisMonth() {
        return totalPayrollThisMonth;
    }
}
