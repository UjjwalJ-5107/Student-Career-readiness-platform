package com.student_success.controller;

import com.student_success.dto.RecommendationResponseDto;
import com.student_success.entity.RecommendationStatus;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.RecommendationService;
import com.student_success.service.StudentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;
    private final StudentService studentService;

    /**
     * GET /api/recommendations
     * Supports fetching recommendations for authenticated student,
     * optional ?studentId= query parameter, or all recommendations.
     */
    @GetMapping
    public ResponseEntity<List<RecommendationResponseDto>> getRecommendations(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(name = "studentId", required = false) Long studentId) {
        Long targetStudentId = studentId;

        if (targetStudentId == null && principal != null) {
            targetStudentId = principal.getStudentId();
            if (targetStudentId == null && principal.getUserId() != null) {
                try {
                    targetStudentId = studentService.getStudentEntityByUserId(principal.getUserId()).getId();
                } catch (Exception ex) {
                    log.debug("No student profile linked for user ID: {}", principal.getUserId());
                }
            }
        }

        if (targetStudentId != null) {
            return ResponseEntity.ok(recommendationService.getRecommendations(targetStudentId));
        }

        return ResponseEntity.ok(recommendationService.getAllRecommendations());
    }

    /**
     * GET /api/recommendations/{studentId}
     * Explicit path variable variant for fetching recommendations of a specific student.
     */
    @GetMapping("/{studentId}")
    public ResponseEntity<List<RecommendationResponseDto>> getRecommendationsForStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(recommendationService.getRecommendations(studentId));
    }

    /**
     * PATCH /api/recommendations/{id}
     * Marks recommendation status as COMPLETED by default, or accepts an explicit status.
     * Supports both query parameter (?status=...) and JSON body ({"status": "..."}).
     */
    @PatchMapping("/{id}")
    public ResponseEntity<RecommendationResponseDto> updateStatus(
            @PathVariable Long id,
            @RequestParam(name = "status", required = false) RecommendationStatus statusParam,
            @RequestBody(required = false) Map<String, Object> body) {
        RecommendationStatus status = RecommendationStatus.COMPLETED;

        if (statusParam != null) {
            status = statusParam;
        } else if (body != null && body.containsKey("status") && body.get("status") != null) {
            try {
                status = RecommendationStatus.valueOf(body.get("status").toString().toUpperCase().trim());
            } catch (IllegalArgumentException e) {
                log.warn("Invalid recommendation status in payload: {}", body.get("status"));
            }
        }

        return ResponseEntity.ok(recommendationService.updateStatus(id, status));
    }
}

