package com.example.demo.dto;

public class AttendanceSummaryDTO {

    private String employeeId;
    private int month;
    private int year;
    private long totalDays;
    private long presentDays;
    private long lateDays;
    private long halfDays;
    private double totalWorkingHours;

    public AttendanceSummaryDTO() {}

    public AttendanceSummaryDTO(String employeeId, int month, int year,
                                long totalDays, long presentDays,
                                long lateDays, long halfDays,
                                double totalWorkingHours) {
        this.employeeId = employeeId;
        this.month = month;
        this.year = year;
        this.totalDays = totalDays;
        this.presentDays = presentDays;
        this.lateDays = lateDays;
        this.halfDays = halfDays;
        this.totalWorkingHours = totalWorkingHours;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public int getMonth() {
        return month;
    }

    public int getYear() {
        return year;
    }

    public long getTotalDays() {
        return totalDays;
    }

    public long getPresentDays() {
        return presentDays;
    }

    public long getLateDays() {
        return lateDays;
    }

    public long getHalfDays() {
        return halfDays;
    }

    public double getTotalWorkingHours() {
        return totalWorkingHours;
    }
}