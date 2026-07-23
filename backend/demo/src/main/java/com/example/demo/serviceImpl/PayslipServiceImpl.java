package com.example.demo.serviceImpl;

import com.example.demo.entity.Payroll;
import com.example.demo.entity.User;
import com.example.demo.repository.PayrollRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.PayslipService;
import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.text.NumberFormat;
import java.time.Month;
import java.util.Locale;

@Service
public class PayslipServiceImpl implements PayslipService {

    private final UserRepository userRepository;
    private final PayrollRepository payrollRepository;

    public PayslipServiceImpl(
            UserRepository userRepository,
            PayrollRepository payrollRepository) {
        this.userRepository = userRepository;
        this.payrollRepository = payrollRepository;
    }

    @Override
    public byte[] generatePayslip(String employeeId) {
        User employee = findEmployee(employeeId);
        Payroll payroll = payrollRepository
                .findFirstByEmployeeIdOrderByYearDescMonthDescIdDesc(employeeId)
                .orElseThrow(() -> new RuntimeException(
                        "Payroll record not found for employee " + employeeId));

        try {
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            Document document = new Document();
            PdfWriter.getInstance(document, outputStream);

            document.open();

            Font titleFont = new Font(Font.HELVETICA, 18, Font.BOLD);
            Font headingFont = new Font(Font.HELVETICA, 13, Font.BOLD);
            Font normalFont = new Font(Font.HELVETICA, 12);

            document.add(new Paragraph("Employee Payslip", titleFont));
            document.add(new Paragraph(" "));
            document.add(new Paragraph(
                    Month.of(payroll.getMonth()) + " " + payroll.getYear(),
                    headingFont));
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Employee Details", headingFont));
            document.add(new Paragraph("Employee Name: " + valueOrDefault(employee.getFullName(), "Employee"), normalFont));
            document.add(new Paragraph("Employee ID: " + valueOrDefault(employee.getEmployeeId(), String.valueOf(employee.getId())), normalFont));
            document.add(new Paragraph("Email: " + valueOrDefault(employee.getEmail(), "N/A"), normalFont));
            document.add(new Paragraph("Role: " + valueOrDefault(employee.getRole(), "EMPLOYEE"), normalFont));
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Salary Details", headingFont));

            PdfPTable salaryTable = new PdfPTable(2);
            salaryTable.setWidthPercentage(100);
            addSalaryRow(salaryTable, "Basic Salary", payroll.getBasicSalary());
            addSalaryRow(salaryTable, "HRA", payroll.getHra());
            addSalaryRow(salaryTable, "Allowance", payroll.getAllowance());
            addSalaryRow(salaryTable, "Tax", payroll.getTax());
            addSalaryRow(salaryTable, "Deduction", payroll.getDeduction());
            addSalaryRow(salaryTable, "Net Salary", payroll.getNetSalary());
            document.add(salaryTable);

            document.close();

            return outputStream.toByteArray();
        } catch (Exception exception) {
            throw new RuntimeException("Failed to generate payslip", exception);
        }
    }

    private void addSalaryRow(PdfPTable table, String label, Double amount) {
        NumberFormat currency = NumberFormat.getNumberInstance(new Locale("en", "IN"));
        currency.setMinimumFractionDigits(2);
        currency.setMaximumFractionDigits(2);
        table.addCell(label);
        table.addCell("Rs. " + currency.format(amount == null ? 0 : amount));
    }

    private User findEmployee(String employeeId) {
        return userRepository.findByEmployeeId(employeeId)
                .or(() -> findByNumericId(employeeId))
                .orElseThrow(() -> new RuntimeException("Employee not found"));
    }

    private java.util.Optional<User> findByNumericId(String employeeId) {
        try {
            return userRepository.findById(Long.parseLong(employeeId));
        } catch (NumberFormatException exception) {
            return java.util.Optional.empty();
        }
    }

    private String valueOrDefault(String value, String defaultValue) {
        return value != null && !value.isBlank() ? value : defaultValue;
    }
}
