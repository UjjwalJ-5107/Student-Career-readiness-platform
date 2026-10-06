package com.student_success.service;

import com.student_success.dto.SubjectResultDto;
import com.student_success.entity.Role;
import com.student_success.entity.Student;
import com.student_success.entity.SubjectResult;
import com.student_success.exception.ResourceNotFoundException;
import com.student_success.repository.SubjectResultRepository;
import com.student_success.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SubjectResultService {

    private final SubjectResultRepository subjectResultRepository;
    private final StudentService studentService;

    @Transactional
    public SubjectResultDto saveSubjectResult(CustomUserPrincipal principal, SubjectResultDto dto) {
        Long targetStudentId = resolveAndValidateStudentId(principal, dto.getStudentId());
        Student student = studentService.getStudentEntity(targetStudentId);

        SubjectResult result;
        if (dto.getId() != null) {
            result = subjectResultRepository.findById(dto.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("SubjectResult", "id", dto.getId()));
            if (!Objects.equals(result.getStudent().getId(), targetStudentId)) {
                throw new AccessDeniedException("Access denied: Subject does not belong to you");
            }
        } else {
            result = new SubjectResult();
            result.setStudent(student);
        }

        result.setSemester(dto.getSemester());
        result.setSubject(dto.getSubject().trim());
        result.setMarks(dto.getMarks());
        result.setGrade(dto.getGrade().trim().toUpperCase());

        SubjectResult saved = subjectResultRepository.save(result);
        log.info("Saved subject result ID {} for student ID {}", saved.getId(), targetStudentId);
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<SubjectResultDto> getSubjectResults(CustomUserPrincipal principal, Long studentId) {
        Long targetStudentId = resolveAndValidateStudentId(principal, studentId);
        return subjectResultRepository.findByStudentIdOrderBySemesterAsc(targetStudentId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteSubjectResult(CustomUserPrincipal principal, Long id) {
        SubjectResult result = subjectResultRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SubjectResult", "id", id));
        resolveAndValidateStudentId(principal, result.getStudent().getId());
        subjectResultRepository.delete(result);
        log.info("Deleted subject result ID {}", id);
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
            throw new AccessDeniedException("Access denied: You can only access your own academic records");
        }

        return principalStudentId;
    }

    private SubjectResultDto toDto(SubjectResult sr) {
        return SubjectResultDto.builder()
                .id(sr.getId())
                .studentId(sr.getStudent() != null ? sr.getStudent().getId() : null)
                .semester(sr.getSemester())
                .subject(sr.getSubject())
                .marks(sr.getMarks())
                .grade(sr.getGrade())
                .build();
    }
}
