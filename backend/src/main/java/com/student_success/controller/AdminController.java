package com.student_success.controller;

import com.student_success.dto.AtRiskStudentDto;
import com.student_success.dto.CohortAnalyticsDto;
import com.student_success.dto.StudentProfileDto;
import com.student_success.dto.SystemMetricsDto;
import com.student_success.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/metrics")
    public ResponseEntity<SystemMetricsDto> getSystemMetrics() {
        return ResponseEntity.ok(adminService.getSystemMetrics());
    }

    @GetMapping("/cohort-analytics")
    public ResponseEntity<CohortAnalyticsDto> getCohortAnalytics() {
        return ResponseEntity.ok(adminService.getCohortAnalytics());
    }

    @GetMapping("/at-risk")
    public ResponseEntity<List<AtRiskStudentDto>> getAtRiskStudents() {
        return ResponseEntity.ok(adminService.getAtRiskStudents());
    }

    @GetMapping("/students")
    public ResponseEntity<List<StudentProfileDto>> getAllStudents() {
        return ResponseEntity.ok(adminService.getAllStudents());
    }
}
