package com.student_success.repository;

import com.student_success.entity.AcademicRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AcademicRecordRepository extends JpaRepository<AcademicRecord, Long> {
    List<AcademicRecord> findByStudentIdOrderBySemesterAsc(Long studentId);
    Optional<AcademicRecord> findByStudentIdAndSemester(Long studentId, Integer semester);
}
