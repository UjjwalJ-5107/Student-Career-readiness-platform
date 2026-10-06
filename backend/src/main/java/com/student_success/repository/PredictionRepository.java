package com.student_success.repository;

import com.student_success.entity.Prediction;
import com.student_success.entity.PredictionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PredictionRepository extends JpaRepository<Prediction, Long> {
    List<Prediction> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<Prediction> findByStudentIdAndPredictionTypeOrderByCreatedAtDesc(Long studentId, PredictionType predictionType);
}
