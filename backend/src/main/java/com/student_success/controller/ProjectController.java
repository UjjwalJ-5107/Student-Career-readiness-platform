package com.student_success.controller;

import com.student_success.dto.ProjectDto;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping("/me")
    public ResponseEntity<List<ProjectDto>> getMyProjects(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(projectService.getProjects(principal, principal.getStudentId()));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN') or #studentId == principal.studentId")
    public ResponseEntity<List<ProjectDto>> getStudentProjects(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(projectService.getProjects(principal, studentId));
    }

    @PostMapping
    public ResponseEntity<ProjectDto> saveProject(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody ProjectDto dto) {
        ProjectDto saved = projectService.saveProject(principal, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long id) {
        projectService.deleteProject(principal, id);
        return ResponseEntity.noContent().build();
    }
}
