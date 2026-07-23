package com.example.demo.repository;

import com.example.demo.entity.EmployeeDocument;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeDocumentRepository extends JpaRepository<EmployeeDocument, Long> {

    List<EmployeeDocument> findByEmployeeIdOrderByUploadedAtDesc(String employeeId);

    List<EmployeeDocument> findAllByOrderByUploadedAtDesc();

    Optional<EmployeeDocument> findByEmployeeIdAndDocumentType(String employeeId, String documentType);
}
