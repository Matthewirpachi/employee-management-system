package com.example.demo.dto;

public class PayslipDTO {

    private String employeeId;
    private Integer month;
    private Integer year;

    private Double basicSalary;
    private Double hra;
    private Double allowance;
    private Double tax;
    private Double deduction;
    private Double netSalary;

    private String message;

    public PayslipDTO() {}

    public PayslipDTO(String employeeId, Integer month, Integer year,
                      Double basicSalary, Double hra, Double allowance,
                      Double tax, Double deduction,
                      Double netSalary, String message) {
        this.employeeId = employeeId;
        this.month = month;
        this.year = year;
        this.basicSalary = basicSalary;
        this.hra = hra;
        this.allowance = allowance;
        this.tax = tax;
        this.deduction = deduction;
        this.netSalary = netSalary;
        this.message = message;
    }

    public String getEmployeeId() { return employeeId; }
    public Integer getMonth() { return month; }
    public Integer getYear() { return year; }
    public Double getBasicSalary() { return basicSalary; }
    public Double getHra() { return hra; }
    public Double getAllowance() { return allowance; }
    public Double getTax() { return tax; }
    public Double getDeduction() { return deduction; }
    public Double getNetSalary() { return netSalary; }
    public String getMessage() { return message; }
}