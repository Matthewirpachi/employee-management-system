package com.example.demo.repository;

import com.example.demo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByEmployeeId(String employeeId);
    List<User> findByRoleIgnoreCase(String role);
    List<User> findByRoleIgnoreCaseOrderByIdDesc(String role);
    long countByRoleIgnoreCase(String role);

    @Query("""
            select coalesce(u.department, 'Unassigned'), count(u)
            from User u
            where upper(u.role) = 'EMPLOYEE'
            group by coalesce(u.department, 'Unassigned')
            order by coalesce(u.department, 'Unassigned')
            """)
    List<Object[]> countEmployeesByDepartment();
}
