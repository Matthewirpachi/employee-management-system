package com.example.demo.repository;

import com.example.demo.entity.Payroll;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PayrollRepository extends JpaRepository<Payroll, Long> {

    List<Payroll> findByEmployeeIdOrderByYearDescMonthDescIdDesc(String employeeId);

    List<Payroll> findByEmployeeIdAndMonthAndYearOrderByIdDesc(
            String employeeId,
            Integer month,
            Integer year
    );

    Optional<Payroll> findFirstByEmployeeIdOrderByYearDescMonthDescIdDesc(String employeeId);

    @Query("""
            select coalesce(sum(p.netSalary), 0)
            from Payroll p
            where p.month = :month and p.year = :year
            """)
    double sumNetSalaryByMonthAndYear(
            @Param("month") Integer month,
            @Param("year") Integer year);

    @Query("""
            select p.month, coalesce(sum(p.netSalary), 0)
            from Payroll p
            where p.year = :year
            group by p.month
            order by p.month
            """)
    List<Object[]> sumNetSalaryByMonth(@Param("year") Integer year);
}
