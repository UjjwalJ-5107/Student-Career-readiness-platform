package com.student_success.controller;

import com.student_success.dto.InternshipDto;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.InternshipService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/internships")
@RequiredArgsConstructor
public class InternshipController {

    private final InternshipService internshipService;

    @GetMapping("/me")
    public ResponseEntity<List<InternshipDto>> getMyInternships(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(internshipService.getInternships(principal, principal.getStudentId()));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN') or #studentId == principal.studentId")
    public ResponseEntity<List<InternshipDto>> getStudentInternships(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(internshipService.getInternships(principal, studentId));
    }

    @PostMapping
    public ResponseEntity<InternshipDto> saveInternship(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody InternshipDto dto) {
        InternshipDto saved = internshipService.saveInternship(principal, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInternship(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long id) {
        internshipService.deleteInternship(principal, id);
        return ResponseEntity.noContent().build();
    }
}
