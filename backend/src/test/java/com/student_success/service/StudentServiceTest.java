package com.student_success.service;

import com.student_success.dto.RollingStatsDto;
import com.student_success.dto.StudentProfileDto;
import com.student_success.entity.AcademicRecord;
import com.student_success.entity.Student;
import com.student_success.entity.User;
import com.student_success.repository.AcademicRecordRepository;
import com.student_success.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private AcademicRecordRepository academicRecordRepository;

    @InjectMocks
    private StudentService studentService;

    private Student mockStudent;
    private User mockUser;

    @BeforeEach
    void setUp() {
        mockUser = User.builder()
                .id(1L)
                .email("student@test.com")
                .build();

        mockStudent = Student.builder()
                .id(10L)
                .user(mockUser)
                .name("Jane Doe")
                .branch("Information Technology")
                .batch("2023-2027")
                .semester(2)
                .build();
    }

    @Test
    void shouldCalculateRollingStatsWithCreditsWeightedAverage() {
        AcademicRecord r1 = AcademicRecord.builder()
                .semester(1)
                .cgpa(new BigDecimal("8.00"))
                .credits(20)
                .attendance(new BigDecimal("90.00"))
                .build();

        AcademicRecord r2 = AcademicRecord.builder()
                .semester(2)
                .cgpa(new BigDecimal("9.00"))
                .credits(20)
                .attendance(new BigDecimal("80.00"))
                .build();

        when(academicRecordRepository.findByStudentIdOrderBySemesterAsc(10L))
                .thenReturn(Arrays.asList(r1, r2));

        RollingStatsDto stats = studentService.calculateRollingStats(10L);

        assertNotNull(stats);
        assertEquals(new BigDecimal("8.50"), stats.getCumulativeCgpa());
        assertEquals(new BigDecimal("85.00"), stats.getAverageAttendance());
        assertEquals(40, stats.getTotalCredits());
        assertEquals(2, stats.getTotalSemestersCompleted());
    }

    @Test
    void shouldCalculateRollingStatsWithZeroCreditsFallback() {
        AcademicRecord r1 = AcademicRecord.builder()
                .semester(1)
                .cgpa(new BigDecimal("7.50"))
                .credits(0)
                .attendance(new BigDecimal("88.00"))
                .build();

        AcademicRecord r2 = AcademicRecord.builder()
                .semester(2)
                .cgpa(new BigDecimal("8.50"))
                .credits(0)
                .attendance(new BigDecimal("92.00"))
                .build();

        when(academicRecordRepository.findByStudentIdOrderBySemesterAsc(10L))
                .thenReturn(Arrays.asList(r1, r2));

        RollingStatsDto stats = studentService.calculateRollingStats(10L);

        assertNotNull(stats);
        assertEquals(new BigDecimal("8.00"), stats.getCumulativeCgpa());
        assertEquals(new BigDecimal("90.00"), stats.getAverageAttendance());
        assertEquals(0, stats.getTotalCredits());
        assertEquals(2, stats.getTotalSemestersCompleted());
    }

    @Test
    void shouldReturnZeroedStatsWhenNoRecords() {
        when(academicRecordRepository.findByStudentIdOrderBySemesterAsc(10L))
                .thenReturn(Collections.emptyList());

        RollingStatsDto stats = studentService.calculateRollingStats(10L);

        assertNotNull(stats);
        assertEquals(new BigDecimal("0.00"), stats.getCumulativeCgpa());
        assertEquals(new BigDecimal("0.00"), stats.getAverageAttendance());
        assertEquals(0, stats.getTotalCredits());
        assertEquals(0, stats.getTotalSemestersCompleted());
    }

    @Test
    void shouldGetProfileByUserId() {
        when(studentRepository.findByUserId(1L)).thenReturn(Optional.of(mockStudent));
        when(academicRecordRepository.findByStudentIdOrderBySemesterAsc(10L)).thenReturn(Collections.emptyList());

        StudentProfileDto profile = studentService.getProfileByUserId(1L);

        assertNotNull(profile);
        assertEquals("Jane Doe", profile.getName());
        assertEquals("student@test.com", profile.getEmail());
        assertEquals("Information Technology", profile.getBranch());
        assertNotNull(profile.getRollingStats());
    }

    @Test
    void shouldUpdateProfileByUserId() {
        StudentProfileDto updateRequest = StudentProfileDto.builder()
                .name("Jane Updated")
                .branch("Data Science")
                .batch("2023-2027")
                .semester(3)
                .build();

        when(studentRepository.findByUserId(1L)).thenReturn(Optional.of(mockStudent));
        when(studentRepository.save(any(Student.class))).thenAnswer(i -> i.getArgument(0));
        when(academicRecordRepository.findByStudentIdOrderBySemesterAsc(10L)).thenReturn(Collections.emptyList());

        StudentProfileDto result = studentService.updateProfileByUserId(1L, updateRequest);

        assertNotNull(result);
        assertEquals("Jane Updated", result.getName());
        assertEquals("Data Science", result.getBranch());
        assertEquals(3, result.getSemester());
    }
}
