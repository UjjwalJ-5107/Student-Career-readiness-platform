package com.student_success.service;

import com.student_success.dto.RecommendationResponseDto;
import com.student_success.entity.Recommendation;
import com.student_success.entity.RecommendationStatus;
import com.student_success.entity.Student;
import com.student_success.exception.ResourceNotFoundException;
import com.student_success.recommendation.RecommendationEngine;
import com.student_success.repository.RecommendationRepository;
import com.student_success.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final StudentRepository studentRepository;
    private final RecommendationRepository recommendationRepository;
    private final RecommendationEngine recommendationEngine;

    @Transactional
    public List<RecommendationResponseDto> refreshRecommendationsForStudent(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        List<Recommendation> generated = recommendationEngine.generateRecommendations(student);

        // Retain uncompleted existing recommendations to avoid duplicates
        List<Recommendation> activeInDb = recommendationRepository
                .findByStudentIdAndStatusOrderByPriorityAscCreatedAtDesc(studentId, RecommendationStatus.PENDING);

        for (Recommendation rec : generated) {
            boolean alreadyExists = activeInDb.stream()
                    .anyMatch(existing -> existing.getAction().equalsIgnoreCase(rec.getAction().trim()) ||
                            (existing.getCategory().equalsIgnoreCase(rec.getCategory().trim()) &&
                             existing.getAction().equalsIgnoreCase(rec.getAction().trim())));
            if (!alreadyExists) {
                rec.setStudent(student);
                rec.setStatus(RecommendationStatus.PENDING);
                if (rec.getCreatedAt() == null) {
                    rec.setCreatedAt(java.time.LocalDateTime.now());
                }
                if (rec.getUpdatedAt() == null) {
                    rec.setUpdatedAt(java.time.LocalDateTime.now());
                }
                recommendationRepository.save(rec);
            }
        }

        return getRecommendations(studentId);
    }

    @Transactional
    public List<RecommendationResponseDto> generateRecommendationsForStudent(Long studentId) {
        return refreshRecommendationsForStudent(studentId);
    }

    public List<Recommendation> generateRecommendations(Student student) {
        return recommendationEngine.generateRecommendations(student);
    }

    @Transactional(readOnly = true)
    public List<RecommendationResponseDto> getRecommendations(Long studentId) {
        return recommendationRepository.findByStudentIdOrderByCreatedAtDesc(studentId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RecommendationResponseDto> getAllRecommendations() {
        return recommendationRepository.findAll().stream()
                .sorted(java.util.Comparator.comparing(Recommendation::getCreatedAt, java.util.Comparator.nullsLast(java.util.Comparator.reverseOrder())))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public RecommendationResponseDto completeRecommendation(Long recommendationId) {
        return updateStatus(recommendationId, RecommendationStatus.COMPLETED);
    }

    @Transactional
    public RecommendationResponseDto updateStatus(Long recommendationId, RecommendationStatus newStatus) {
        Recommendation recommendation = recommendationRepository.findById(recommendationId)
                .orElseThrow(() -> new ResourceNotFoundException("Recommendation", "id", recommendationId));

        RecommendationStatus targetStatus = (newStatus != null) ? newStatus : RecommendationStatus.COMPLETED;
        recommendation.setStatus(targetStatus);
        recommendation.setUpdatedAt(java.time.LocalDateTime.now());
        Recommendation updated = recommendationRepository.save(recommendation);
        log.info("Updated recommendation ID {} status to {}", recommendationId, targetStatus);
        return toDto(updated);
    }

    private RecommendationResponseDto toDto(Recommendation rec) {
        return RecommendationResponseDto.builder()
                .id(rec.getId())
                .studentId(rec.getStudent() != null ? rec.getStudent().getId() : null)
                .category(rec.getCategory())
                .action(rec.getAction())
                .priority(rec.getPriority())
                .status(rec.getStatus())
                .createdAt(rec.getCreatedAt())
                .build();
    }
}
