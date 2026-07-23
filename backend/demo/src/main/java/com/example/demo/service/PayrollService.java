package com.example.demo.service;

import com.example.demo.entity.Payroll;
import java.util.List;

public interface PayrollService {

    Payroll generatePayroll(Payroll payroll);

    List<Payroll> getPayrollByEmployeeId(String employeeId);

    Payroll getMonthlyPayroll(String employeeId, Integer month, Integer year);
}