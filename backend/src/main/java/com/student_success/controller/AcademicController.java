package com.student_success.controller;

import com.student_success.dto.AcademicRecordRequest;
import com.student_success.dto.AcademicRecordResponse;
import com.student_success.dto.RollingStatsDto;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.AcademicService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/academic")
@RequiredArgsConstructor
public class AcademicController {

    private final AcademicService academicService;

    @PostMapping
    public ResponseEntity<AcademicRecordResponse> addAcademicRecord(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody AcademicRecordRequest request) {
        AcademicRecordResponse response = academicService.saveAcademicRecord(principal, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me")
    public ResponseEntity<List<AcademicRecordResponse>> getMyAcademicRecords(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        List<AcademicRecordResponse> records = academicService.getAcademicRecords(principal, principal.getStudentId());
        return ResponseEntity.ok(records);
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN') or #studentId == principal.studentId")
    public ResponseEntity<List<AcademicRecordResponse>> getStudentAcademicRecords(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId) {
        List<AcademicRecordResponse> records = academicService.getAcademicRecords(principal, studentId);
        return ResponseEntity.ok(records);
    }

    @GetMapping("/stats/me")
    public ResponseEntity<RollingStatsDto> getMyRollingStats(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        RollingStatsDto stats = academicService.getRollingStats(principal, principal.getStudentId());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/stats/{studentId}")
    @PreAuthorize("hasRole('ADMIN') or #studentId == principal.studentId")
    public ResponseEntity<RollingStatsDto> getStudentRollingStats(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId) {
        RollingStatsDto stats = academicService.getRollingStats(principal, studentId);
        return ResponseEntity.ok(stats);
    }
}
