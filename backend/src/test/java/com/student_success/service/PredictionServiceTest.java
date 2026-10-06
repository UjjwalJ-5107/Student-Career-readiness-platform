package com.student_success.service;

import com.student_success.dto.PredictionRequestDto;
import com.student_success.dto.PredictionResponseDto;
import com.student_success.entity.*;
import com.student_success.ml.MLClient;
import com.student_success.repository.PredictionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PredictionServiceTest {

    @Mock
    private StudentService studentService;

    @Mock
    private MLClient mlClient;

    @Mock
    private PredictionRepository predictionRepository;

    @Mock
    private RecommendationService recommendationService;

    private PredictionService predictionService;

    @BeforeEach
    void setUp() {
        predictionService = new PredictionService(studentService, mlClient, predictionRepository, recommendationService);
    }

    @Test
    void shouldCollectFeaturesFromMySQLAndPersistAcademicPrediction() {
        Long studentId = 1L;
        Student student = Student.builder()
                .id(studentId)
                .name("Alex Johnson")
                .academicRecords(new ArrayList<>(List.of(
                        AcademicRecord.builder().semester(1).cgpa(new BigDecimal("7.80")).attendance(new BigDecimal("88.00")).build(),
                        AcademicRecord.builder().semester(2).cgpa(new BigDecimal("8.20")).attendance(new BigDecimal("91.50")).build()
                )))
                .subjectResults(new ArrayList<>(List.of(
                        SubjectResult.builder().subject("Data Structures").marks(new BigDecimal("85.00")).grade("A").build(),
                        SubjectResult.builder().subject("Databases").marks(new BigDecimal("75.00")).grade("B").build()
                )))
                .assessments(new ArrayList<>(List.of(
                        Assessment.builder().category("DSA").score(new BigDecimal("78.00")).date(LocalDate.of(2026, 1, 15)).build(),
                        Assessment.builder().category("DBMS").score(new BigDecimal("82.50")).date(LocalDate.of(2026, 2, 10)).build()
                )))
                .projects(new ArrayList<>(List.of(
                        Project.builder().title("E-Commerce Microservices").domain("Web").techStack("Spring, React").complexity("HIGH").build(),
                        Project.builder().title("ML Classifier").domain("AI").techStack("Python, FastAPI").complexity("MEDIUM").build()
                )))
                .internships(new ArrayList<>(List.of(
                        Internship.builder().companyType("Product").duration(8).domain("Backend").build()
                )))
                .build();

        when(studentService.getStudentEntity(studentId)).thenReturn(student);

        PredictionResponseDto mlResponse = PredictionResponseDto.builder()
                .prediction(new BigDecimal("8.35"))
                .modelVersion("academic-rf-v1")
                .confidenceNote("Model inference successful")
                .isFallback(false)
                .build();

        when(mlClient.predictAcademicPerformance(any(PredictionRequestDto.class))).thenReturn(mlResponse);

        PredictionResponseDto result = predictionService.generateAcademicPrediction(studentId);

        assertNotNull(result);
        assertEquals(new BigDecimal("8.35"), result.getPrediction());
        assertEquals("academic-rf-v1", result.getModelVersion());
        assertFalse(result.getIsFallback());

        // Verify ML client received correctly aggregated features from MySQL
        ArgumentCaptor<PredictionRequestDto> featureCaptor = ArgumentCaptor.forClass(PredictionRequestDto.class);
        verify(mlClient).predictAcademicPerformance(featureCaptor.capture());
        PredictionRequestDto capturedFeatures = featureCaptor.getValue();

        assertEquals(new BigDecimal("8.20"), capturedFeatures.getPreviousCgpa());
        assertEquals(new BigDecimal("91.50"), capturedFeatures.getAttendancePct());
        assertEquals(new BigDecimal("80.00"), capturedFeatures.getInternalAvg()); // (85 + 75) / 2
        assertEquals(new BigDecimal("78.00"), capturedFeatures.getDsaScore());
        assertEquals(new BigDecimal("82.50"), capturedFeatures.getDbmsScore());
        assertEquals(2, capturedFeatures.getProjectsCount());
        assertEquals(2, capturedFeatures.getInternshipMonths()); // 8 weeks / 4

        // Verify persistence into predictions table
        ArgumentCaptor<Prediction> predictionCaptor = ArgumentCaptor.forClass(Prediction.class);
        verify(predictionRepository).save(predictionCaptor.capture());
        Prediction savedPrediction = predictionCaptor.getValue();

        assertEquals(student, savedPrediction.getStudent());
        assertEquals(PredictionType.ACADEMIC_CGPA, savedPrediction.getPredictionType());
        assertEquals(new BigDecimal("8.35"), savedPrediction.getValue());
        assertEquals("academic-rf-v1", savedPrediction.getModelVersion());
        assertNotNull(savedPrediction.getCreatedAt());

        // Verify recommendation refresh trigger
        verify(recommendationService).refreshRecommendationsForStudent(studentId);
    }

    @Test
    void shouldPersistPlacementPredictionAndTriggerRecommendations() {
        Long studentId = 2L;
        Student student = Student.builder()
                .id(studentId)
                .name("Sarah Lee")
                .projects(new ArrayList<>())
                .academicRecords(new ArrayList<>())
                .assessments(new ArrayList<>())
                .internships(new ArrayList<>())
                .build();

        when(studentService.getStudentEntity(studentId)).thenReturn(student);

        PredictionResponseDto mlResponse = PredictionResponseDto.builder()
                .prediction(new BigDecimal("75.00"))
                .modelVersion("placement-rf-v1")
                .confidenceNote("Readiness computed")
                .isFallback(false)
                .build();

        when(mlClient.predictPlacementReadiness(any(PredictionRequestDto.class))).thenReturn(mlResponse);

        PredictionResponseDto result = predictionService.generatePlacementPrediction(studentId);

        assertNotNull(result);
        assertEquals(new BigDecimal("75.00"), result.getPrediction());

        verify(predictionRepository).save(argThat(p ->
                PredictionType.PLACEMENT_READINESS.equals(p.getPredictionType()) &&
                new BigDecimal("75.00").equals(p.getValue()) &&
                "placement-rf-v1".equals(p.getModelVersion())
        ));
        verify(recommendationService).refreshRecommendationsForStudent(studentId);
    }
}