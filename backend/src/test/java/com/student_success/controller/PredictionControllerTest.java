package com.student_success.controller;

import com.student_success.dto.PredictionRequestDto;
import com.student_success.dto.PredictionResponseDto;
import com.student_success.entity.Role;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.PredictionService;
import com.student_success.service.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PredictionControllerTest {

    @Mock
    private PredictionService predictionService;

    @Mock
    private StudentService studentService;

    private PredictionController predictionController;
    private CustomUserPrincipal mockPrincipal;

    @BeforeEach
    void setUp() {
        predictionController = new PredictionController(predictionService, studentService);
        mockPrincipal = CustomUserPrincipal.builder()
                .userId(1L)
                .email("student@college.edu")
                .password("password")
                .role(Role.STUDENT)
                .studentId(10L)
                .authorities(java.util.Collections.emptyList())
                .build();
    }

    @Test
    void shouldInvokePredictionServiceForAcademicCurrent() {
        PredictionResponseDto expected = PredictionResponseDto.builder()
                .prediction(new BigDecimal("8.50"))
                .modelVersion("academic-rf-v1.0")
                .isFallback(false)
                .build();

        when(predictionService.generateAcademicPrediction(10L, null)).thenReturn(expected);

        ResponseEntity<PredictionResponseDto> response = predictionController.predictAcademicCurrent(mockPrincipal, null);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertEquals(new BigDecimal("8.50"), response.getBody().getPrediction());
        verify(predictionService).generateAcademicPrediction(10L, null);
    }

    @Test
    void shouldInvokePredictionServiceForPlacementCurrent() {
        PredictionResponseDto expected = PredictionResponseDto.builder()
                .prediction(new BigDecimal("85.00"))
                .modelVersion("placement-rf-v1.0")
                .isFallback(false)
                .build();

        when(predictionService.generatePlacementPrediction(10L, null)).thenReturn(expected);

        ResponseEntity<PredictionResponseDto> response = predictionController.predictPlacementCurrent(mockPrincipal, null);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertEquals(new BigDecimal("85.00"), response.getBody().getPrediction());
        verify(predictionService).generatePlacementPrediction(10L, null);
    }

    @Test
    void shouldInvokePredictionServiceForAcademicWithStudentId() {
        Long studentId = 10L;
        PredictionResponseDto expected = PredictionResponseDto.builder()
                .prediction(new BigDecimal("8.50"))
                .modelVersion("academic-rf-v1")
                .isFallback(false)
                .build();

        when(predictionService.generateAcademicPrediction(studentId, null)).thenReturn(expected);

        ResponseEntity<PredictionResponseDto> response = predictionController.predictAcademic(mockPrincipal, studentId, null);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertEquals(new BigDecimal("8.50"), response.getBody().getPrediction());
        verify(predictionService).generateAcademicPrediction(studentId, null);
    }

    @Test
    void shouldInvokePredictionServiceForPlacementWithStudentId() {
        Long studentId = 10L;
        PredictionResponseDto expected = PredictionResponseDto.builder()
                .prediction(new BigDecimal("85.00"))
                .modelVersion("placement-rf-v1")
                .isFallback(false)
                .build();

        when(predictionService.generatePlacementPrediction(studentId, null)).thenReturn(expected);

        ResponseEntity<PredictionResponseDto> response = predictionController.predictPlacement(mockPrincipal, studentId, null);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertEquals(new BigDecimal("85.00"), response.getBody().getPrediction());
        verify(predictionService).generatePlacementPrediction(studentId, null);
    }

    @Test
    void shouldReturnCollectedFeaturesForStudent() {
        Long studentId = 10L;
        PredictionRequestDto features = PredictionRequestDto.builder()
                .previousCgpa(new BigDecimal("8.10"))
                .attendancePct(new BigDecimal("85.00"))
                .internalAvg(new BigDecimal("78.00"))
                .dsaScore(new BigDecimal("80.00"))
                .dbmsScore(new BigDecimal("75.00"))
                .projectsCount(2)
                .internshipMonths(1)
                .build();

        when(predictionService.collectFeaturesForStudent(studentId)).thenReturn(features);

        ResponseEntity<PredictionRequestDto> response = predictionController.getCollectedFeatures(mockPrincipal, studentId);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertEquals(new BigDecimal("8.10"), response.getBody().getPreviousCgpa());
        verify(predictionService).collectFeaturesForStudent(studentId);
    }
}
