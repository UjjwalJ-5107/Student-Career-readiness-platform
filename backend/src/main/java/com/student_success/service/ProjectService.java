package com.student_success.service;

import com.student_success.dto.ProjectDto;
import com.student_success.entity.Project;
import com.student_success.entity.Role;
import com.student_success.entity.Student;
import com.student_success.exception.ResourceNotFoundException;
import com.student_success.repository.ProjectRepository;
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
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final StudentService studentService;

    @Transactional
    public ProjectDto saveProject(CustomUserPrincipal principal, ProjectDto dto) {
        Long targetStudentId = resolveAndValidateStudentId(principal, dto.getStudentId());
        Student student = studentService.getStudentEntity(targetStudentId);

        Project project;
        if (dto.getId() != null) {
            project = projectRepository.findById(dto.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project", "id", dto.getId()));
            if (!Objects.equals(project.getStudent().getId(), targetStudentId)) {
                throw new AccessDeniedException("Access denied: Project does not belong to you");
            }
        } else {
            project = new Project();
            project.setStudent(student);
        }

        project.setTitle(dto.getTitle().trim());
        project.setDomain(dto.getDomain().trim());
        project.setTechStack(dto.getTechStack().trim());
        project.setComplexity(dto.getComplexity().trim());

        Project saved = projectRepository.save(project);
        log.info("Saved project ID {} ('{}') for student ID {}", saved.getId(), saved.getTitle(), targetStudentId);
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ProjectDto> getProjects(CustomUserPrincipal principal, Long studentId) {
        Long targetStudentId = resolveAndValidateStudentId(principal, studentId);
        return projectRepository.findByStudentIdOrderByIdDesc(targetStudentId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteProject(CustomUserPrincipal principal, Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", id));
        resolveAndValidateStudentId(principal, project.getStudent().getId());
        projectRepository.delete(project);
        log.info("Deleted project ID {}", id);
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
            throw new AccessDeniedException("Access denied: You can only access your own projects");
        }

        return principalStudentId;
    }

    private ProjectDto toDto(Project p) {
        return ProjectDto.builder()
                .id(p.getId())
                .studentId(p.getStudent() != null ? p.getStudent().getId() : null)
                .title(p.getTitle())
                .domain(p.getDomain())
                .techStack(p.getTechStack())
                .complexity(p.getComplexity())
                .build();
    }
}
