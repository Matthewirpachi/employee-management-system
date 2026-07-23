package com.example.demo.dto;

import com.example.demo.entity.EmployeeDocument;
import java.time.LocalDateTime;

public class EmployeeDocumentResponse {

    private final Long id;
    private final String employeeId;
    private final String employeeName;
    private final String documentType;
    private final String originalFileName;
    private final String contentType;
    private final Long fileSize;
    private final LocalDateTime uploadedAt;

    public EmployeeDocumentResponse(
            Long id,
            String employeeId,
            String employeeName,
            String documentType,
            String originalFileName,
            String contentType,
            Long fileSize,
            LocalDateTime uploadedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.documentType = documentType;
        this.originalFileName = originalFileName;
        this.contentType = contentType;
        this.fileSize = fileSize;
        this.uploadedAt = uploadedAt;
    }

    public static EmployeeDocumentResponse fromDocument(
            EmployeeDocument document,
            String employeeName) {
        return new EmployeeDocumentResponse(
                document.getId(),
                document.getEmployeeId(),
                employeeName,
                document.getDocumentType(),
                document.getOriginalFileName(),
                document.getContentType(),
                document.getFileSize(),
                document.getUploadedAt());
    }

    public Long getId() {
        return id;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public String getEmployeeName() {
        return employeeName;
    }

    public String getDocumentType() {
        return documentType;
    }

    public String getOriginalFileName() {
        return originalFileName;
    }

    public String getContentType() {
        return contentType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}
