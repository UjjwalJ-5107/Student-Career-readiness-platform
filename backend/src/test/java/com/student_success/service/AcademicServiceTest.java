package com.student_success.service;

import com.student_success.dto.AcademicRecordRequest;
import com.student_success.dto.AcademicRecordResponse;
import com.student_success.dto.RollingStatsDto;
import com.student_success.entity.AcademicRecord;
import com.student_success.entity.Role;
import com.student_success.entity.Student;
import com.student_success.repository.AcademicRecordRepository;
import com.student_success.security.CustomUserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AcademicServiceTest {

    @Mock
    private AcademicRecordRepository academicRecordRepository;

    @Mock
    private StudentService studentService;

    @InjectMocks
    private AcademicService academicService;

    private Student mockStudent;
    private CustomUserPrincipal studentPrincipal;
    private CustomUserPrincipal adminPrincipal;

    @BeforeEach
    void setUp() {
        mockStudent = Student.builder()
                .id(10L)
                .name("Alice")
                .branch("Computer Science")
                .batch("2022-2026")
                .semester(3)
                .build();

        studentPrincipal = CustomUserPrincipal.builder()
                .userId(1L)
                .email("alice@example.com")
                .role(Role.STUDENT)
                .studentId(10L)
                .authorities(Collections.emptyList())
                .build();

        adminPrincipal = CustomUserPrincipal.builder()
                .userId(99L)
                .email("admin@example.com")
                .role(Role.ADMIN)
                .studentId(null)
                .authorities(Collections.emptyList())
                .build();
    }

    @Test
    void shouldSaveRecordAndUpdateRollingStatsForStudent() {
        AcademicRecordRequest request = AcademicRecordRequest.builder()
                .studentId(10L)
                .semester(2)
                .cgpa(new BigDecimal("8.50"))
                .credits(22)
                .attendance(new BigDecimal("92.00"))
                .build();

        AcademicRecord savedRecord = AcademicRecord.builder()
                .id(101L)
                .student(mockStudent)
                .semester(2)
                .cgpa(new BigDecimal("8.50"))
                .credits(22)
                .attendance(new BigDecimal("92.00"))
                .build();

        RollingStatsDto rollingStats = RollingStatsDto.builder()
                .cumulativeCgpa(new BigDecimal("8.50"))
                .averageAttendance(new BigDecimal("92.00"))
                .totalCredits(22)
                .totalSemestersCompleted(1)
                .build();

        when(studentService.getStudentEntity(10L)).thenReturn(mockStudent);
        when(academicRecordRepository.findByStudentIdAndSemester(10L, 2)).thenReturn(Optional.empty());
        when(academicRecordRepository.save(any(AcademicRecord.class))).thenReturn(savedRecord);
        when(studentService.calculateRollingStats(10L)).thenReturn(rollingStats);

        AcademicRecordResponse response = academicService.saveAcademicRecord(studentPrincipal, request);

        assertNotNull(response);
        assertEquals(101L, response.getId());
        assertEquals(10L, response.getStudentId());
        assertEquals(2, response.getSemester());
        assertEquals(new BigDecimal("8.50"), response.getCgpa());
        assertNotNull(response.getRollingStats());
        assertEquals(new BigDecimal("8.50"), response.getRollingStats().getCumulativeCgpa());
    }

    @Test
    void shouldDenyStudentSavingRecordForAnotherStudent() {
        AcademicRecordRequest request = AcademicRecordRequest.builder()
                .studentId(999L) // different student
                .semester(1)
                .cgpa(new BigDecimal("9.00"))
                .credits(20)
                .attendance(new BigDecimal("95.00"))
                .build();

        assertThrows(AccessDeniedException.class, () ->
                academicService.saveAcademicRecord(studentPrincipal, request));
    }

    @Test
    void shouldAllowAdminToSaveRecordForAnyStudent() {
        AcademicRecordRequest request = AcademicRecordRequest.builder()
                .studentId(10L)
                .semester(1)
                .cgpa(new BigDecimal("9.00"))
                .credits(20)
                .attendance(new BigDecimal("95.00"))
                .build();

        AcademicRecord savedRecord = AcademicRecord.builder()
                .id(102L)
                .student(mockStudent)
                .semester(1)
                .cgpa(new BigDecimal("9.00"))
                .credits(20)
                .attendance(new BigDecimal("95.00"))
                .build();

        when(studentService.getStudentEntity(10L)).thenReturn(mockStudent);
        when(academicRecordRepository.findByStudentIdAndSemester(10L, 1)).thenReturn(Optional.empty());
        when(academicRecordRepository.save(any(AcademicRecord.class))).thenReturn(savedRecord);
        when(studentService.calculateRollingStats(10L)).thenReturn(RollingStatsDto.builder().build());

        AcademicRecordResponse response = academicService.saveAcademicRecord(adminPrincipal, request);

        assertNotNull(response);
        assertEquals(102L, response.getId());
    }
}
