package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "payroll")
public class Payroll {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String employeeId;

    private Double basicSalary;

    private Double hra;

    private Double allowance;

    private Double deduction;

    private Double tax;

    private Double netSalary;

    private Integer month;

    private Integer year;

    public Payroll() {}

    public Long getId() {
        return id;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public Double getBasicSalary() {
        return basicSalary;
    }

    public Double getHra() {
        return hra;
    }

    public Double getAllowance() {
        return allowance;
    }

    public Double getDeduction() {
        return deduction;
    }

    public Double getTax() {
        return tax;
    }

    public Double getNetSalary() {
        return netSalary;
    }

    public Integer getMonth() {
        return month;
    }

    public Integer getYear() {
        return year;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }

    public void setBasicSalary(Double basicSalary) {
        this.basicSalary = basicSalary;
    }

    public void setHra(Double hra) {
        this.hra = hra;
    }

    public void setAllowance(Double allowance) {
        this.allowance = allowance;
    }

    public void setDeduction(Double deduction) {
        this.deduction = deduction;
    }

    public void setTax(Double tax) {
        this.tax = tax;
    }

    public void setNetSalary(Double netSalary) {
        this.netSalary = netSalary;
    }

    public void setMonth(Integer month) {
        this.month = month;
    }

    public void setYear(Integer year) {
        this.year = year;
    }
}