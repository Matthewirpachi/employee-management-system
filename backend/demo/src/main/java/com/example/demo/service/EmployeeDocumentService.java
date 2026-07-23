package com.example.demo.service;

import com.example.demo.dto.EmployeeDocumentResponse;
import com.example.demo.entity.EmployeeDocument;
import com.example.demo.entity.User;
import com.example.demo.repository.EmployeeDocumentRepository;
import com.example.demo.repository.UserRepository;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EmployeeDocumentService {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "RESUME",
            "AADHAAR_PAN",
            "OFFER_LETTER");

    private final EmployeeDocumentRepository employeeDocumentRepository;
    private final UserRepository userRepository;

    public EmployeeDocumentService(
            EmployeeDocumentRepository employeeDocumentRepository,
            UserRepository userRepository) {
        this.employeeDocumentRepository = employeeDocumentRepository;
        this.userRepository = userRepository;
    }

    public EmployeeDocumentResponse uploadForEmployee(
            String email,
            String documentType,
            MultipartFile file) {
        User employee = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee account not found"));

        String normalizedType = normalizeType(documentType);
        validateFile(file);

        EmployeeDocument document = employeeDocumentRepository
                .findByEmployeeIdAndDocumentType(employee.getEmployeeId(), normalizedType)
                .orElseGet(EmployeeDocument::new);

        try {
            document.setEmployeeId(employee.getEmployeeId());
            document.setDocumentType(normalizedType);
            document.setOriginalFileName(file.getOriginalFilename());
            document.setContentType(file.getContentType());
            document.setFileSize(file.getSize());
            document.setUploadedAt(LocalDateTime.now());
            document.setData(file.getBytes());
        } catch (IOException error) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR, "Unable to read uploaded file");
        }

        return EmployeeDocumentResponse.fromDocument(
                employeeDocumentRepository.save(document),
                employee.getFullName());
    }

    public List<EmployeeDocumentResponse> getMyDocuments(String email) {
        User employee = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee account not found"));

        return employeeDocumentRepository
                .findByEmployeeIdOrderByUploadedAtDesc(employee.getEmployeeId())
                .stream()
                .map(document -> EmployeeDocumentResponse.fromDocument(
                        document,
                        employee.getFullName()))
                .toList();
    }

    public List<EmployeeDocumentResponse> getAllDocuments() {
        Map<String, String> employeeNames = userRepository.findAll().stream()
                .filter(user -> user.getEmployeeId() != null)
                .collect(Collectors.toMap(
                        User::getEmployeeId,
                        User::getFullName,
                        (current, replacement) -> current));

        return employeeDocumentRepository.findAllByOrderByUploadedAtDesc().stream()
                .map(document -> EmployeeDocumentResponse.fromDocument(
                        document,
                        employeeNames.getOrDefault(document.getEmployeeId(), "Employee")))
                .toList();
    }

    public EmployeeDocument getDocumentForAdmin(Long id) {
        return employeeDocumentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Document not found"));
    }

    public EmployeeDocument getMyDocument(String email, Long id) {
        User employee = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee account not found"));

        EmployeeDocument document = getDocumentForAdmin(id);

        if (!employee.getEmployeeId().equals(document.getEmployeeId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You can only view your own documents");
        }

        return document;
    }

    private String normalizeType(String documentType) {
        if (documentType == null || documentType.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Document type is required");
        }

        String normalizedType = documentType.trim().toUpperCase();

        if (!ALLOWED_TYPES.contains(normalizedType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported document type");
        }

        return normalizedType;
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Document file is required");
        }
    }
}
