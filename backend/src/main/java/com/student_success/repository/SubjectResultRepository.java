package com.student_success.repository;

import com.student_success.entity.SubjectResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubjectResultRepository extends JpaRepository<SubjectResult, Long> {
    List<SubjectResult> findByStudentIdOrderBySemesterAsc(Long studentId);
    List<SubjectResult> findByStudentIdAndSemester(Long studentId, Integer semester);
}
