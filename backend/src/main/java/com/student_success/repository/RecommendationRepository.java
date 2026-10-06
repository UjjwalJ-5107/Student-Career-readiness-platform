package com.student_success.repository;

import com.student_success.entity.Priority;
import com.student_success.entity.Recommendation;
import com.student_success.entity.RecommendationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {
    List<Recommendation> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<Recommendation> findByStudentIdAndStatusOrderByPriorityAscCreatedAtDesc(Long studentId, RecommendationStatus status);
    List<Recommendation> findByStudentIdAndPriority(Long studentId, Priority priority);
}
