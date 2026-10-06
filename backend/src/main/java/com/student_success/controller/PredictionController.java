package com.student_success.controller;

import com.student_success.dto.PredictionRequestDto;
import com.student_success.dto.PredictionResponseDto;
import com.student_success.entity.Prediction;
import com.student_success.entity.Role;
import com.student_success.entity.Student;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.PredictionService;
import com.student_success.service.StudentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Objects;

@Slf4j
@RestController
@RequestMapping("/api/predictions")
@RequiredArgsConstructor
public class PredictionController {

    private final PredictionService predictionService;
    private final StudentService studentService;

    /**
     * POST /api/predictions/academic
     * Authenticated endpoint to trigger next-semester CGPA prediction for current student.
     */
    @PostMapping("/academic")
    public ResponseEntity<PredictionResponseDto> predictAcademicCurrent(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestBody(required = false) PredictionRequestDto request) {
        Long targetStudentId = resolveStudentId(principal, null);
        return ResponseEntity.ok(predictionService.generateAcademicPrediction(targetStudentId, request));
    }

    /**
     * POST /api/predictions/placement
     * Authenticated endpoint to trigger placement readiness estimation for current student.
     */
    @PostMapping("/placement")
    public ResponseEntity<PredictionResponseDto> predictPlacementCurrent(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestBody(required = false) PredictionRequestDto request) {
        Long targetStudentId = resolveStudentId(principal, null);
        return ResponseEntity.ok(predictionService.generatePlacementPrediction(targetStudentId, request));
    }

    /**
     * POST /api/predictions/academic/{studentId}
     * Admin or self-service targeted academic prediction endpoint.
     */
    @PostMapping("/academic/{studentId}")
    public ResponseEntity<PredictionResponseDto> predictAcademic(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId,
            @RequestBody(required = false) PredictionRequestDto request) {
        Long targetStudentId = resolveStudentId(principal, studentId);
        return ResponseEntity.ok(predictionService.generateAcademicPrediction(targetStudentId, request));
    }

    /**
     * POST /api/predictions/placement/{studentId}
     * Admin or self-service targeted placement readiness prediction endpoint.
     */
    @PostMapping("/placement/{studentId}")
    public ResponseEntity<PredictionResponseDto> predictPlacement(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId,
            @RequestBody(required = false) PredictionRequestDto request) {
        Long targetStudentId = resolveStudentId(principal, studentId);
        return ResponseEntity.ok(predictionService.generatePlacementPrediction(targetStudentId, request));
    }

    /**
     * GET /api/predictions/history
     * Retrieve prediction history for current student.
     */
    @GetMapping("/history")
    public ResponseEntity<List<Prediction>> getMyPredictionHistory(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        Long targetStudentId = resolveStudentId(principal, null);
        return ResponseEntity.ok(predictionService.getPredictionHistory(targetStudentId));
    }

    /**
     * GET /api/predictions/{studentId}/history
     * Admin or targeted prediction audit history retrieval.
     */
    @GetMapping("/{studentId}/history")
    public ResponseEntity<List<Prediction>> getPredictionHistory(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId) {
        Long targetStudentId = resolveStudentId(principal, studentId);
        return ResponseEntity.ok(predictionService.getPredictionHistory(targetStudentId));
    }

    /**
     * GET /api/predictions/{studentId}/features
     * Inspect aggregated features collected from student records before sending to ML service.
     */
    @GetMapping("/{studentId}/features")
    public ResponseEntity<PredictionRequestDto> getCollectedFeatures(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId) {
        Long targetStudentId = resolveStudentId(principal, studentId);
        return ResponseEntity.ok(predictionService.collectFeaturesForStudent(targetStudentId));
    }

    private Long resolveStudentId(CustomUserPrincipal principal, Long requestedStudentId) {
        if (principal == null) {
            // For backward compatibility in local dev if unauthenticated
            return (requestedStudentId != null) ? requestedStudentId : 1L;
        }
        if (principal.getRole() == Role.ADMIN) {
            return (requestedStudentId != null) ? requestedStudentId : 1L;
        }
        Long principalStudentId = principal.getStudentId();
        if (principalStudentId == null) {
            Student student = studentService.getStudentEntityByUserId(principal.getUserId());
            principalStudentId = student.getId();
        }
        if (requestedStudentId != null && !Objects.equals(requestedStudentId, principalStudentId)) {
            throw new AccessDeniedException("Access denied: You cannot view predictions for another student");
        }
        return principalStudentId;
    }
}
