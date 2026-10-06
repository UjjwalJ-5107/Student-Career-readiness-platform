package com.student_success.recommendation;

import com.student_success.entity.Recommendation;
import com.student_success.entity.Student;

import java.util.List;

public interface RecommendationEngine {
    List<Recommendation> generateRecommendations(Student student);
}
