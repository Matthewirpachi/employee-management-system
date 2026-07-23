package com.example.demo.controller;

import com.example.demo.dto.EmployeeDocumentResponse;
import com.example.demo.entity.EmployeeDocument;
import com.example.demo.service.EmployeeDocumentService;
import com.example.demo.service.NotificationService;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin("*")
public class EmployeeDocumentController {

    private final EmployeeDocumentService employeeDocumentService;
    private final NotificationService notificationService;

    public EmployeeDocumentController(
            EmployeeDocumentService employeeDocumentService,
            NotificationService notificationService) {
        this.employeeDocumentService = employeeDocumentService;
        this.notificationService = notificationService;
    }

    @PostMapping(value = "/mine/{documentType}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public EmployeeDocumentResponse uploadMyDocument(
            Authentication authentication,
            @PathVariable String documentType,
            @RequestParam("file") MultipartFile file) {
        EmployeeDocumentResponse document = employeeDocumentService.uploadForEmployee(
                authentication.getName(),
                documentType,
                file);
        notificationService.notifyAdmins(
                "Employee document uploaded",
                document.getEmployeeName() + " (" + document.getEmployeeId()
                        + ") uploaded " + document.getDocumentType() + ".",
                "DOCUMENT_UPLOADED");
        return document;
    }

    @GetMapping("/mine")
    public List<EmployeeDocumentResponse> getMyDocuments(Authentication authentication) {
        return employeeDocumentService.getMyDocuments(authentication.getName());
    }

    @GetMapping("/admin")
    public List<EmployeeDocumentResponse> getAllDocuments() {
        return employeeDocumentService.getAllDocuments();
    }

    @GetMapping("/mine/{id}/download")
    public ResponseEntity<byte[]> downloadMyDocument(
            Authentication authentication,
            @PathVariable Long id) {
        return buildDocumentResponse(
                employeeDocumentService.getMyDocument(authentication.getName(), id));
    }

    @GetMapping("/admin/{id}/download")
    public ResponseEntity<byte[]> downloadDocumentForAdmin(@PathVariable Long id) {
        return buildDocumentResponse(employeeDocumentService.getDocumentForAdmin(id));
    }

    private ResponseEntity<byte[]> buildDocumentResponse(EmployeeDocument document) {
        MediaType mediaType = document.getContentType() == null
                ? MediaType.APPLICATION_OCTET_STREAM
                : MediaType.parseMediaType(document.getContentType());

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + document.getOriginalFileName() + "\"")
                .contentType(mediaType)
                .body(document.getData());
    }
}
