package com.example.demo.serviceImpl;

import com.example.demo.dto.AttendanceSummaryDTO;
import com.example.demo.entity.Attendance;
import com.example.demo.entity.AttendanceStatus;
import com.example.demo.repository.AttendanceRepository;
import com.example.demo.service.AttendanceService;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AttendanceServiceImpl implements AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Override
    public Attendance checkIn(String employeeId) {

        LocalDate today = LocalDate.now();

        if (attendanceRepository.findByEmployeeIdAndDate(employeeId, today).isPresent()) {
            throw new RuntimeException("Already checked in today");
        }

        Attendance attendance = new Attendance();
        attendance.setEmployeeId(employeeId);
        attendance.setDate(today);
        attendance.setCheckInTime(LocalTime.now());

        LocalTime lateTime = LocalTime.of(10, 0);

        if (attendance.getCheckInTime().isAfter(lateTime)) {
            attendance.setStatus(AttendanceStatus.LATE);
        } else {
            attendance.setStatus(AttendanceStatus.PRESENT);
        }

        return attendanceRepository.save(attendance);
    }

    @Override
    public Attendance checkOut(String employeeId) {

        LocalDate today = LocalDate.now();

        Attendance attendance = attendanceRepository
                .findByEmployeeIdAndDate(employeeId, today)
                .orElseThrow(() -> new RuntimeException("Check-in not found"));

        if (attendance.getCheckOutTime() != null) {
            throw new RuntimeException("Already checked out today");
        }

        LocalTime checkOutTime = LocalTime.now();
        attendance.setCheckOutTime(checkOutTime);

        if (attendance.getCheckInTime() == null) {
    throw new RuntimeException("Please check-in first");
    }

        long minutes = Duration.between(attendance.getCheckInTime(), checkOutTime).toMinutes();
        double hours = minutes / 60.0;

        attendance.setWorkingHours(hours);

          if (hours >= 8) {
       attendance.setStatus(AttendanceStatus.PRESENT);
     } else if (hours >= 4) {
       attendance.setStatus(AttendanceStatus.HALF_DAY);
     } else {
       attendance.setStatus(AttendanceStatus.ABSENT);
     }

        return attendanceRepository.save(attendance);
    }

    @Override
      public AttendanceSummaryDTO getMonthlySummary(String employeeId, int month, int year) {

    List<Attendance> records = attendanceRepository.findByEmployeeId(employeeId);

    List<Attendance> monthlyRecords = records.stream()
            .filter(a -> a.getDate().getMonthValue() == month)
            .filter(a -> a.getDate().getYear() == year)
            .toList();

    long totalDays = monthlyRecords.size();

    long presentDays = monthlyRecords.stream()
            .filter(a -> a.getStatus().toString().equals("PRESENT"))
            .count();

    long lateDays = monthlyRecords.stream()
            .filter(a -> a.getStatus().toString().equals("LATE"))
            .count();

    long halfDays = monthlyRecords.stream()
            .filter(a -> a.getStatus().toString().equals("HALF_DAY"))
            .count();

    double totalWorkingHours = monthlyRecords.stream()
            .filter(a -> a.getWorkingHours() != null)
            .mapToDouble(a -> a.getWorkingHours())
            .sum();

    return new AttendanceSummaryDTO(
            employeeId,
            month,
            year,
            totalDays,
            presentDays,
            lateDays,
            halfDays,
            totalWorkingHours
    );
  }

    @Override
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAllByOrderByDateDesc();
    }

    @Override
    public List<Attendance> getAttendanceByEmployeeId(String employeeId) {
        return attendanceRepository.findByEmployeeIdOrderByDateDesc(employeeId);
    }
  }