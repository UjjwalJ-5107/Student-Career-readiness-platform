package com.student_success.service;

import com.student_success.dto.SkillDto;
import com.student_success.entity.Role;
import com.student_success.entity.Skill;
import com.student_success.entity.Student;
import com.student_success.exception.ResourceNotFoundException;
import com.student_success.repository.SkillRepository;
import com.student_success.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SkillService {

    private final SkillRepository skillRepository;
    private final StudentService studentService;

    @Transactional
    public SkillDto saveSkill(CustomUserPrincipal principal, SkillDto dto) {
        Long targetStudentId = resolveAndValidateStudentId(principal, dto.getStudentId());
        Student student = studentService.getStudentEntity(targetStudentId);

        Optional<Skill> existing = skillRepository.findByStudentIdAndSkillNameIgnoreCase(targetStudentId, dto.getSkillName().trim());
        Skill skill = existing.orElseGet(() -> {
            Skill s = new Skill();
            s.setStudent(student);
            s.setSkillName(dto.getSkillName().trim());
            return s;
        });

        skill.setLevel(dto.getLevel().trim());
        skill.setEvidenceCount(dto.getEvidenceCount());

        Skill saved = skillRepository.save(skill);
        log.info("Saved skill ID {} ('{}') for student ID {}", saved.getId(), saved.getSkillName(), targetStudentId);
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<SkillDto> getSkills(CustomUserPrincipal principal, Long studentId) {
        Long targetStudentId = resolveAndValidateStudentId(principal, studentId);
        return skillRepository.findByStudentIdOrderByIdAsc(targetStudentId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteSkill(CustomUserPrincipal principal, Long id) {
        Skill skill = skillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", id));
        resolveAndValidateStudentId(principal, skill.getStudent().getId());
        skillRepository.delete(skill);
        log.info("Deleted skill ID {}", id);
    }

    private Long resolveAndValidateStudentId(CustomUserPrincipal principal, Long requestedStudentId) {
        if (principal == null) {
            throw new AccessDeniedException("Unauthenticated access");
        }
        if (principal.getRole() == Role.ADMIN) {
            return (requestedStudentId != null) ? requestedStudentId : principal.getStudentId();
        }

        Long principalStudentId = principal.getStudentId();
        if (principalStudentId == null) {
            Student student = studentService.getStudentEntityByUserId(principal.getUserId());
            principalStudentId = student.getId();
        }

        if (requestedStudentId != null && !Objects.equals(requestedStudentId, principalStudentId)) {
            throw new AccessDeniedException("Access denied: You can only access your own skills");
        }

        return principalStudentId;
    }

    private SkillDto toDto(Skill s) {
        return SkillDto.builder()
                .id(s.getId())
                .studentId(s.getStudent() != null ? s.getStudent().getId() : null)
                .skillName(s.getSkillName())
                .level(s.getLevel())
                .evidenceCount(s.getEvidenceCount())
                .build();
    }
}
