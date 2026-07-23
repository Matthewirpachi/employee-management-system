package com.example.demo.dto;

import java.util.List;

public class AdminAnalyticsResponse {

    private final List<AttendanceTrend> attendanceTrends;
    private final List<NamedCount> employeesByDepartment;
    private final List<MonthlyAmount> monthlyPayrollExpenses;
    private final List<NamedCount> leaveStatistics;

    public AdminAnalyticsResponse(
            List<AttendanceTrend> attendanceTrends,
            List<NamedCount> employeesByDepartment,
            List<MonthlyAmount> monthlyPayrollExpenses,
            List<NamedCount> leaveStatistics) {
        this.attendanceTrends = attendanceTrends;
        this.employeesByDepartment = employeesByDepartment;
        this.monthlyPayrollExpenses = monthlyPayrollExpenses;
        this.leaveStatistics = leaveStatistics;
    }

    public List<AttendanceTrend> getAttendanceTrends() {
        return attendanceTrends;
    }

    public List<NamedCount> getEmployeesByDepartment() {
        return employeesByDepartment;
    }

    public List<MonthlyAmount> getMonthlyPayrollExpenses() {
        return monthlyPayrollExpenses;
    }

    public List<NamedCount> getLeaveStatistics() {
        return leaveStatistics;
    }

    public static class AttendanceTrend {
        private final String month;
        private final long present;
        private final long absent;
        private final long late;
        private final long halfDay;

        public AttendanceTrend(
                String month,
                long present,
                long absent,
                long late,
                long halfDay) {
            this.month = month;
            this.present = present;
            this.absent = absent;
            this.late = late;
            this.halfDay = halfDay;
        }

        public String getMonth() {
            return month;
        }

        public long getPresent() {
            return present;
        }

        public long getAbsent() {
            return absent;
        }

        public long getLate() {
            return late;
        }

        public long getHalfDay() {
            return halfDay;
        }
    }

    public static class MonthlyAmount {
        private final String month;
        private final double amount;

        public MonthlyAmount(String month, double amount) {
            this.month = month;
            this.amount = amount;
        }

        public String getMonth() {
            return month;
        }

        public double getAmount() {
            return amount;
        }
    }

    public static class NamedCount {
        private final String name;
        private final long value;

        public NamedCount(String name, long value) {
            this.name = name;
            this.value = value;
        }

        public String getName() {
            return name;
        }

        public long getValue() {
            return value;
        }
    }
}
