package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.AttendanceSummaryDTO;
import com.example.demo.entity.Attendance;

public interface AttendanceService {

    Attendance checkIn(String employeeId);

    Attendance checkOut(String employeeId);

    List<Attendance> getAllAttendance();

    List<Attendance> getAttendanceByEmployeeId(String employeeId);
    
    AttendanceSummaryDTO getMonthlySummary(String employeeId, int month, int year);
}