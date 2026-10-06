package com.student_success.service;

import com.student_success.dto.AssessmentRequest;
import com.student_success.dto.AssessmentResponse;
import com.student_success.entity.Assessment;
import com.student_success.entity.Role;
import com.student_success.entity.Student;
import com.student_success.repository.AssessmentRepository;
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
public class AssessmentService {

    private final AssessmentRepository assessmentRepository;
    private final StudentService studentService;

    @Transactional
    public AssessmentResponse addAssessment(CustomUserPrincipal principal, AssessmentRequest request) {
        Long targetStudentId = resolveAndValidateStudentId(principal, request.getStudentId());
        Student student = studentService.getStudentEntity(targetStudentId);

        Assessment assessment = Assessment.builder()
                .student(student)
                .category(request.getCategory().trim())
                .score(request.getScore())
                .date(request.getDate())
                .build();

        Assessment saved = assessmentRepository.save(assessment);
        log.info("Saved assessment ID: {} for student ID: {}, category: {}",
                saved.getId(), targetStudentId, saved.getCategory());

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AssessmentResponse> getAssessments(CustomUserPrincipal principal, Long studentId) {
        Long targetStudentId = resolveAndValidateStudentId(principal, studentId);
        return assessmentRepository.findByStudentIdOrderByDateDesc(targetStudentId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private Long resolveAndValidateStudentId(CustomUserPrincipal principal, Long requestedStudentId) {
        if (principal.getRole() == Role.ADMIN) {
            if (requestedStudentId == null) {
                throw new IllegalArgumentException("Student ID is required for administrative operations");
            }
            return requestedStudentId;
        }

        Long principalStudentId = principal.getStudentId();
        if (principalStudentId == null) {
            Student student = studentService.getStudentEntityByUserId(principal.getUserId());
            principalStudentId = student.getId();
        }

        if (requestedStudentId != null && !Objects.equals(requestedStudentId, principalStudentId)) {
            throw new AccessDeniedException("Access denied: You can only access or modify your own assessments");
        }

        return principalStudentId;
    }

    private AssessmentResponse toResponse(Assessment assessment) {
        return AssessmentResponse.builder()
                .id(assessment.getId())
                .studentId(assessment.getStudent() != null ? assessment.getStudent().getId() : null)
                .category(assessment.getCategory())
                .score(assessment.getScore())
                .date(assessment.getDate())
                .build();
    }
}
