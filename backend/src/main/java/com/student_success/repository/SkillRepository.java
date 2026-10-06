package com.student_success.repository;

import com.student_success.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {
    List<Skill> findByStudentIdOrderByIdAsc(Long studentId);
    Optional<Skill> findByStudentIdAndSkillNameIgnoreCase(Long studentId, String skillName);
    void deleteByStudentIdAndSkillNameIgnoreCase(Long studentId, String skillName);
}
