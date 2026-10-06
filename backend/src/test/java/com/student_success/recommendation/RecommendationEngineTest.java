package com.student_success.recommendation;

import com.student_success.dto.RecommendationResponseDto;
import com.student_success.entity.*;
import com.student_success.repository.RecommendationRepository;
import com.student_success.repository.StudentRepository;
import com.student_success.service.RecommendationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RecommendationEngineTest {

    private RuleBasedRecommendationEngine recommendationEngine;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private RecommendationRepository recommendationRepository;

    private RecommendationService recommendationService;

    @BeforeEach
    void setUp() {
        recommendationEngine = new RuleBasedRecommendationEngine();
        recommendationService = new RecommendationService(studentRepository, recommendationRepository, recommendationEngine);
    }

    @Test
    void shouldGenerateHighPriorityDsaRecommendationWhenScoreBelow60() {
        Student student = Student.builder()
                .id(1L)
                .name("Alex Smith")
                .assessments(new ArrayList<>(List.of(
                        Assessment.builder()
                                .category("DSA")
                                .score(new BigDecimal("52.50"))
                                .date(LocalDate.now())
                                .build()
                )))
                .projects(new ArrayList<>(List.of(
                        Project.builder().title("Portfolio Site").build()
                )))
                .academicRecords(new ArrayList<>(List.of(
                        AcademicRecord.builder().semester(1).cgpa(new BigDecimal("8.00")).attendance(new BigDecimal("85.00")).build()
                )))
                .build();

        List<Recommendation> recommendations = recommendationEngine.generateRecommendations(student);

        assertNotNull(recommendations);
        assertTrue(recommendations.stream().anyMatch(r ->
                "DSA".equalsIgnoreCase(r.getCategory()) &&
                "Complete arrays, strings and graph practice plan".equals(r.getAction()) &&
                Priority.HIGH.equals(r.getPriority())));
    }

    @Test
    void shouldGenerateHighPriorityDbmsRecommendationWhenScoreBelow60() {
        Student student = Student.builder()
                .id(1L)
                .name("Alex Smith")
                .assessments(new ArrayList<>(List.of(
                        Assessment.builder()
                                .category("DBMS")
                                .score(new BigDecimal("55.00"))
                                .date(LocalDate.now())
                                .build()
                )))
                .projects(new ArrayList<>(List.of(
                        Project.builder().title("Portfolio Site").build()
                )))
                .academicRecords(new ArrayList<>(List.of(
                        AcademicRecord.builder().semester(1).cgpa(new BigDecimal("8.00")).attendance(new BigDecimal("85.00")).build()
                )))
                .build();

        List<Recommendation> recommendations = recommendationEngine.generateRecommendations(student);

        assertNotNull(recommendations);
        assertTrue(recommendations.stream().anyMatch(r ->
                "DBMS".equalsIgnoreCase(r.getCategory()) &&
                "Revise normalization, SQL joins and transactions".equals(r.getAction()) &&
                Priority.HIGH.equals(r.getPriority())));
    }

    @Test
    void shouldGenerateAttendanceRecommendationWhenBelow75Percent() {
        Student student = Student.builder()
                .id(1L)
                .name("Alex Smith")
                .academicRecords(new ArrayList<>(List.of(
                        AcademicRecord.builder().semester(1).cgpa(new BigDecimal("8.00")).attendance(new BigDecimal("71.50")).build()
                )))
                .projects(new ArrayList<>(List.of(
                        Project.builder().title("Portfolio Site").build()
                )))
                .build();

        List<Recommendation> recommendations = recommendationEngine.generateRecommendations(student);

        assertNotNull(recommendations);
        assertTrue(recommendations.stream().anyMatch(r ->
                "ATTENDANCE".equalsIgnoreCase(r.getCategory()) &&
                "Flag attendance risk and prioritize upcoming classes".equals(r.getAction()) &&
                Priority.HIGH.equals(r.getPriority())));
    }

    @Test
    void shouldGeneratePortfolioRecommendationWhenProjectsCountIsZero() {
        Student student = Student.builder()
                .id(1L)
                .name("Alex Smith")
                .projects(new ArrayList<>())
                .academicRecords(new ArrayList<>(List.of(
                        AcademicRecord.builder().semester(1).cgpa(new BigDecimal("8.00")).attendance(new BigDecimal("85.00")).build()
                )))
                .build();

        List<Recommendation> recommendations = recommendationEngine.generateRecommendations(student);

        assertNotNull(recommendations);
        assertTrue(recommendations.stream().anyMatch(r ->
                "PORTFOLIO".equalsIgnoreCase(r.getCategory()) &&
                "Start a project milestone plan".equals(r.getAction()) &&
                Priority.MEDIUM.equals(r.getPriority())));
    }

    @Test
    void shouldGenerateAcademicTrendRecommendationWhenTrendDeclining() {
        Student student = Student.builder()
                .id(1L)
                .name("Alex Smith")
                .academicRecords(new ArrayList<>(List.of(
                        AcademicRecord.builder().semester(1).cgpa(new BigDecimal("8.50")).attendance(new BigDecimal("85.00")).build(),
                        AcademicRecord.builder().semester(2).cgpa(new BigDecimal("7.80")).attendance(new BigDecimal("85.00")).build()
                )))
                .projects(new ArrayList<>(List.of(
                        Project.builder().title("Portfolio Site").build()
                )))
                .build();

        List<Recommendation> recommendations = recommendationEngine.generateRecommendations(student);

        assertNotNull(recommendations);
        assertTrue(recommendations.stream().anyMatch(r ->
                "ACADEMIC_PERFORMANCE".equalsIgnoreCase(r.getCategory()) &&
                "Prioritize weak subjects and schedule revision blocks".equals(r.getAction()) &&
                Priority.MEDIUM.equals(r.getPriority())));
    }

    @Test
    void shouldNotDuplicatePendingRecommendations() {
        Student student = Student.builder()
                .id(1L)
                .name("Alex Smith")
                .assessments(new ArrayList<>(List.of(
                        Assessment.builder().category("DSA").score(new BigDecimal("50.00")).date(LocalDate.now()).build()
                )))
                .projects(new ArrayList<>(List.of(
                        Project.builder().title("Project 1").build()
                )))
                .academicRecords(new ArrayList<>(List.of(
                        AcademicRecord.builder().semester(1).cgpa(new BigDecimal("8.00")).attendance(new BigDecimal("80.00")).build()
                )))
                .build();

        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));

        // Existing pending recommendation already in DB
        Recommendation existingPending = Recommendation.builder()
                .id(10L)
                .category("DSA")
                .action("Complete arrays, strings and graph practice plan")
                .priority(Priority.HIGH)
                .status(RecommendationStatus.PENDING)
                .build();

        when(recommendationRepository.findByStudentIdAndStatusOrderByPriorityAscCreatedAtDesc(1L, RecommendationStatus.PENDING))
                .thenReturn(List.of(existingPending));
        when(recommendationRepository.findByStudentIdOrderByCreatedAtDesc(1L))
                .thenReturn(List.of(existingPending));

        List<RecommendationResponseDto> result = recommendationService.refreshRecommendationsForStudent(1L);

        assertNotNull(result);
        assertEquals(1, result.size());
        // Verify save is never called because the pending recommendation already exists
        verify(recommendationRepository, never()).save(any(Recommendation.class));
    }

    @Test
    void shouldMarkRecommendationAsCompleted() {
        Recommendation existing = Recommendation.builder()
                .id(42L)
                .category("DSA")
                .action("Complete arrays, strings and graph practice plan")
                .priority(Priority.HIGH)
                .status(RecommendationStatus.PENDING)
                .build();

        when(recommendationRepository.findById(42L)).thenReturn(Optional.of(existing));
        when(recommendationRepository.save(any(Recommendation.class))).thenAnswer(inv -> inv.getArgument(0));

        RecommendationResponseDto updated = recommendationService.completeRecommendation(42L);

        assertNotNull(updated);
        assertEquals(RecommendationStatus.COMPLETED, updated.getStatus());
        verify(recommendationRepository).save(argThat(r -> RecommendationStatus.COMPLETED.equals(r.getStatus())));
    }
}