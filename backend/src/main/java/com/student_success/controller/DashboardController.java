package com.student_success.controller;

import com.student_success.dto.DashboardSummaryDto;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<DashboardSummaryDto> getMyDashboard(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(name = "studentId", required = false) Long studentId) {
        return ResponseEntity.ok(dashboardService.getDashboardSummary(principal, studentId));
    }

    @GetMapping("/{studentId}")
    @PreAuthorize("hasRole('ADMIN') or #studentId == principal.studentId")
    public ResponseEntity<DashboardSummaryDto> getStudentDashboard(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(dashboardService.getDashboardSummary(principal, studentId));
    }
}
