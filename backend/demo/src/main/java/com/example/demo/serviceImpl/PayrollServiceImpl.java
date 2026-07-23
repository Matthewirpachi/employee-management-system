package com.example.demo.serviceImpl;

import com.example.demo.entity.Payroll;
import com.example.demo.repository.PayrollRepository;
import com.example.demo.service.PayrollService;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PayrollServiceImpl implements PayrollService {

    @Autowired
    private PayrollRepository payrollRepository;

    @Override
    public Payroll generatePayroll(Payroll payroll) {
        Payroll payrollToSave = payrollRepository
                .findByEmployeeIdAndMonthAndYearOrderByIdDesc(
                        payroll.getEmployeeId(),
                        payroll.getMonth(),
                        payroll.getYear())
                .stream()
                .findFirst()
                .orElse(payroll);

        double basicSalary = payroll.getBasicSalary() == null ? 0 : payroll.getBasicSalary();
        double hra = payroll.getHra() == null ? 0 : payroll.getHra();
        double allowance = payroll.getAllowance() == null ? 0 : payroll.getAllowance();
        double tax = payroll.getTax() == null ? 0 : payroll.getTax();
        double deduction = payroll.getDeduction() == null ? 0 : payroll.getDeduction();

        double netSalary = basicSalary + hra + allowance - tax - deduction;

        payrollToSave.setEmployeeId(payroll.getEmployeeId());
        payrollToSave.setBasicSalary(basicSalary);
        payrollToSave.setHra(hra);
        payrollToSave.setAllowance(allowance);
        payrollToSave.setTax(tax);
        payrollToSave.setDeduction(deduction);
        payrollToSave.setMonth(payroll.getMonth());
        payrollToSave.setYear(payroll.getYear());
        payrollToSave.setNetSalary(netSalary);

        return payrollRepository.save(payrollToSave);
    }

    @Override
    public List<Payroll> getPayrollByEmployeeId(String employeeId) {
        Map<String, Payroll> latestPayrolls = new LinkedHashMap<>();
        payrollRepository.findByEmployeeIdOrderByYearDescMonthDescIdDesc(employeeId)
                .forEach(payroll -> latestPayrolls.putIfAbsent(
                        payroll.getYear() + "-" + payroll.getMonth(),
                        payroll));
        return List.copyOf(latestPayrolls.values());
    }

    @Override
    public Payroll getMonthlyPayroll(String employeeId, Integer month, Integer year) {
        return payrollRepository
                .findByEmployeeIdAndMonthAndYearOrderByIdDesc(employeeId, month, year)
                .stream()
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Payroll not found"));
    }
}
