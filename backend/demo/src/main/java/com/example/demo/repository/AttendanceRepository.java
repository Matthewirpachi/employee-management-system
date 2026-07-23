package com.example.demo.repository;

import com.example.demo.entity.Attendance;
import com.example.demo.entity.AttendanceStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByEmployeeIdOrderByDateDesc(String employeeId);

    List<Attendance> findAllByOrderByDateDesc();

    Optional<Attendance> findByEmployeeIdAndDate(String employeeId, LocalDate date);

    List<Attendance> findByEmployeeId(String employeeId);

    long countByDateAndStatusIn(LocalDate date, List<AttendanceStatus> statuses);

    long countByDateAndStatus(LocalDate date, AttendanceStatus status);

    @Query("""
            select month(a.date), a.status, count(a)
            from Attendance a
            where year(a.date) = :year
            group by month(a.date), a.status
            order by month(a.date)
            """)
    List<Object[]> countAttendanceByMonthAndStatus(@Param("year") int year);
}
