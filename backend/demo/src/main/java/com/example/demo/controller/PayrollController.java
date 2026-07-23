package com.example.demo.controller;

import com.example.demo.dto.PayslipDTO;
import com.example.demo.entity.Payroll;
import com.example.demo.service.AuditLogService;
import com.example.demo.service.EmailNotificationService;
import com.example.demo.service.PayslipService;
import com.example.demo.service.PayrollService;
import com.example.demo.service.NotificationService;
import com.example.demo.service.UserService;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payroll")
@CrossOrigin("*")
public class PayrollController {

    @Autowired
    private PayrollService payrollService;

    @Autowired
    private PayslipService payslipService;

    @Autowired
    private UserService userService;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private EmailNotificationService emailNotificationService;

    @Autowired
    private NotificationService notificationService;

    @PostMapping("/generate")
    public Payroll generatePayroll(Authentication authentication, @RequestBody Payroll payroll) {
        Payroll generatedPayroll = payrollService.generatePayroll(payroll);
        auditLogService.record(
                "PAYROLL_GENERATED",
                authentication.getName(),
                "Generated payroll for " + generatedPayroll.getEmployeeId()
                        + " for " + generatedPayroll.getMonth()
                        + "/" + generatedPayroll.getYear());
        emailNotificationService.sendPayrollGeneratedNotification(generatedPayroll);
        notificationService.notifyEmployee(
                generatedPayroll.getEmployeeId(),
                "Payroll generated",
                "Your payroll for " + generatedPayroll.getMonth() + "/"
                        + generatedPayroll.getYear() + " has been generated.",
                "PAYROLL_GENERATED");

        return generatedPayroll;
    }

    @GetMapping("/employee/{employeeId}")
    public List<Payroll> getPayrollByEmployeeId(@PathVariable String employeeId) {
        return payrollService.getPayrollByEmployeeId(employeeId);
    }

    @GetMapping("/mine")
    public List<Payroll> getMyPayroll(Authentication authentication) {
        String employeeId = userService.getProfile(authentication.getName()).getEmployeeId();
        return payrollService.getPayrollByEmployeeId(employeeId);
    }

    @GetMapping("/employee/{employeeId}/{month}/{year}")
    public Payroll getMonthlyPayroll(
            @PathVariable String employeeId,
            @PathVariable Integer month,
            @PathVariable Integer year
    ) {
        return payrollService.getMonthlyPayroll(employeeId, month, year);
    }

    @GetMapping("/employee/{employeeId}/payslip/{month}/{year}")
    public PayslipDTO generatePayslipDetails(
        @PathVariable String employeeId,
        @PathVariable Integer month,
        @PathVariable Integer year) {

    Payroll payroll = payrollService.getMonthlyPayroll(employeeId, month, year);

    return new PayslipDTO(
            payroll.getEmployeeId(),
            payroll.getMonth(),
            payroll.getYear(),
            payroll.getBasicSalary(),
            payroll.getHra(),
            payroll.getAllowance(),
            payroll.getTax(),
            payroll.getDeduction(),
            payroll.getNetSalary(),
            "Payslip generated successfully"
    );
    }

    @GetMapping(value = "/payslip/{employeeId}", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> downloadPayslip(@PathVariable String employeeId) {
        byte[] payslip = payslipService.generatePayslip(employeeId);

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=payslip-" + employeeId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(payslip);
    }

    @GetMapping(value = "/payslip/mine", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> downloadMyPayslip(Authentication authentication) {
        String employeeId = userService.getProfile(authentication.getName()).getEmployeeId();
        byte[] payslip = payslipService.generatePayslip(employeeId);

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=payslip-" + employeeId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(payslip);
    }
}
