package com.student_success.controller;

import com.student_success.dto.SkillDto;
import com.student_success.security.CustomUserPrincipal;
import com.student_success.service.SkillService;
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
@RequestMapping("/api/skills")
@RequiredArgsConstructor
public class SkillController {

    private final SkillService skillService;

    @GetMapping("/me")
    public ResponseEntity<List<SkillDto>> getMySkills(
            @AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(skillService.getSkills(principal, principal.getStudentId()));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN') or #studentId == principal.studentId")
    public ResponseEntity<List<SkillDto>> getStudentSkills(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(skillService.getSkills(principal, studentId));
    }

    @PostMapping
    public ResponseEntity<SkillDto> saveSkill(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody SkillDto dto) {
        SkillDto saved = skillService.saveSkill(principal, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSkill(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long id) {
        skillService.deleteSkill(principal, id);
        return ResponseEntity.noContent().build();
    }
}
