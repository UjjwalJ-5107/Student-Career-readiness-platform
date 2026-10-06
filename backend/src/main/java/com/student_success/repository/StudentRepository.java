package com.student_success.repository;

import com.student_success.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByUserId(Long userId);

    @Query("SELECT s FROM Student s LEFT JOIN FETCH s.academicRecords WHERE s.id = :id")
    Optional<Student> findByIdWithAcademicRecords(@Param("id") Long id);

    @Query("SELECT s FROM Student s LEFT JOIN FETCH s.predictions WHERE s.id = :id")
    Optional<Student> findByIdWithPredictions(@Param("id") Long id);
}
