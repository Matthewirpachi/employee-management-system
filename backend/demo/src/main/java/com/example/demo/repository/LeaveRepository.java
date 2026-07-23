package com.example.demo.repository;

import com.example.demo.entity.LeaveRequest;
import com.example.demo.entity.LeaveRequest.Status;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface LeaveRepository extends JpaRepository<LeaveRequest, Long> {

    List<LeaveRequest> findByEmployeeIdOrderByStartDateDesc(String employeeId);

    List<LeaveRequest> findAllByOrderByStartDateDesc();

    long countByStatus(Status status);

    @Query("""
            select l.status, count(l)
            from LeaveRequest l
            group by l.status
            """)
    List<Object[]> countLeavesByStatus();
}
