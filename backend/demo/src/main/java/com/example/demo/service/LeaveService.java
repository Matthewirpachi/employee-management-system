package com.example.demo.service;

import com.example.demo.entity.LeaveRequest;
import com.example.demo.entity.LeaveRequest.Status;
import com.example.demo.entity.User;
import com.example.demo.repository.LeaveRepository;
import com.example.demo.repository.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LeaveService {

    private final LeaveRepository leaveRepository;
    private final UserRepository userRepository;

    public LeaveService(LeaveRepository leaveRepository, UserRepository userRepository) {
        this.leaveRepository = leaveRepository;
        this.userRepository = userRepository;
    }

    public LeaveRequest applyLeave(String email, LeaveRequest request) {
        User employee = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee account not found"));

        validateRequest(request);

        LeaveRequest leaveRequest = new LeaveRequest();
        leaveRequest.setEmployeeId(employee.getEmployeeId());
        leaveRequest.setLeaveType(request.getLeaveType().trim());
        leaveRequest.setStartDate(request.getStartDate());
        leaveRequest.setEndDate(request.getEndDate());
        leaveRequest.setReason(request.getReason().trim());
        leaveRequest.setStatus(Status.PENDING);

        return leaveRepository.save(leaveRequest);
    }

    public List<LeaveRequest> getEmployeeLeaveHistory(String email) {
        User employee = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee account not found"));

        return leaveRepository.findByEmployeeIdOrderByStartDateDesc(employee.getEmployeeId());
    }

    public List<LeaveRequest> getAllRequests() {
        return leaveRepository.findAllByOrderByStartDateDesc();
    }

    public LeaveRequest updateStatus(Long id, Status status) {
        LeaveRequest request = leaveRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Leave request not found"));

        if (request.getStatus() != Status.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Only pending leave requests can be updated");
        }

        request.setStatus(status);
        return leaveRepository.save(request);
    }

    private void validateRequest(LeaveRequest request) {
        if (request.getLeaveType() == null || request.getLeaveType().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Leave type is required");
        }

        if (request.getStartDate() == null || request.getEndDate() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Start date and end date are required");
        }

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "End date cannot be before start date");
        }

        if (request.getReason() == null || request.getReason().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Reason is required");
        }
    }
}
