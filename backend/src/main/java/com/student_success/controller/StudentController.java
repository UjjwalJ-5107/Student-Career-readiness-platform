package com.student_success.controller;

import com.student_success.dto.AssessmentRequest;
import com.student_success.dto.AssessmentResponse;
import com.student_success.dto.StudentProfileDto;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.AssessmentService;
import com.student_success.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private final AssessmentService assessmentService;

    @GetMapping("/me")
    public ResponseEntity<StudentProfileDto> getMyProfile(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        StudentProfileDto profile = studentService.getProfileByUserId(principal.getUserId());
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/me")
    public ResponseEntity<StudentProfileDto> updateMyProfile(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody StudentProfileDto profileDto) {
        StudentProfileDto updated = studentService.updateProfileByUserId(principal.getUserId(), profileDto);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/{studentId}")
    @PreAuthorize("hasRole('ADMIN') or #studentId == principal.studentId")
    public ResponseEntity<StudentProfileDto> getStudentProfile(
            @PathVariable Long studentId) {
        StudentProfileDto profile = studentService.getProfileByStudentId(studentId);
        return ResponseEntity.ok(profile);
    }

    @PostMapping("/assessments")
    public ResponseEntity<AssessmentResponse> addAssessment(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody AssessmentRequest request) {
        AssessmentResponse response = assessmentService.addAssessment(principal, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/assessments")
    public ResponseEntity<List<AssessmentResponse>> getMyAssessments(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        List<AssessmentResponse> responses = assessmentService.getAssessments(principal, principal.getStudentId());
        return ResponseEntity.ok(responses);
    }
}
