package com.student_success.controller;

import com.student_success.dto.SubjectResultDto;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.SubjectResultService;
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
@RequestMapping("/api/subjects")
@RequiredArgsConstructor
public class SubjectResultController {

    private final SubjectResultService subjectResultService;

    @GetMapping("/me")
    public ResponseEntity<List<SubjectResultDto>> getMySubjectResults(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(subjectResultService.getSubjectResults(principal, principal.getStudentId()));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN') or #studentId == principal.studentId")
    public ResponseEntity<List<SubjectResultDto>> getStudentSubjectResults(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(subjectResultService.getSubjectResults(principal, studentId));
    }

    @PostMapping
    public ResponseEntity<SubjectResultDto> saveSubjectResult(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody SubjectResultDto dto) {
        SubjectResultDto saved = subjectResultService.saveSubjectResult(principal, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSubjectResult(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long id) {
        subjectResultService.deleteSubjectResult(principal, id);
        return ResponseEntity.noContent().build();
    }
}
