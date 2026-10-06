package com.student_success.service;

import com.student_success.dto.InternshipDto;
import com.student_success.entity.Internship;
import com.student_success.entity.Role;
import com.student_success.entity.Student;
import com.student_success.exception.ResourceNotFoundException;
import com.student_success.repository.InternshipRepository;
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
public class InternshipService {

    private final InternshipRepository internshipRepository;
    private final StudentService studentService;

    @Transactional
    public InternshipDto saveInternship(CustomUserPrincipal principal, InternshipDto dto) {
        Long targetStudentId = resolveAndValidateStudentId(principal, dto.getStudentId());
        Student student = studentService.getStudentEntity(targetStudentId);

        Internship internship;
        if (dto.getId() != null) {
            internship = internshipRepository.findById(dto.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Internship", "id", dto.getId()));
            if (!Objects.equals(internship.getStudent().getId(), targetStudentId)) {
                throw new AccessDeniedException("Access denied: Internship does not belong to you");
            }
        } else {
            internship = new Internship();
            internship.setStudent(student);
        }

        internship.setCompanyType(dto.getCompanyType().trim());
        internship.setDuration(dto.getDuration());
        internship.setDomain(dto.getDomain().trim());

        Internship saved = internshipRepository.save(internship);
        log.info("Saved internship ID {} for student ID {}", saved.getId(), targetStudentId);
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<InternshipDto> getInternships(CustomUserPrincipal principal, Long studentId) {
        Long targetStudentId = resolveAndValidateStudentId(principal, studentId);
        return internshipRepository.findByStudentIdOrderByIdDesc(targetStudentId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteInternship(CustomUserPrincipal principal, Long id) {
        Internship internship = internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship", "id", id));
        resolveAndValidateStudentId(principal, internship.getStudent().getId());
        internshipRepository.delete(internship);
        log.info("Deleted internship ID {}", id);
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
            throw new AccessDeniedException("Access denied: You can only access your own internships");
        }

        return principalStudentId;
    }

    private InternshipDto toDto(Internship i) {
        return InternshipDto.builder()
                .id(i.getId())
                .studentId(i.getStudent() != null ? i.getStudent().getId() : null)
                .companyType(i.getCompanyType())
                .duration(i.getDuration())
                .domain(i.getDomain())
                .build();
    }
}
