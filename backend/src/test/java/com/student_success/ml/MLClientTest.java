package com.student_success.ml;

import com.student_success.dto.PredictionRequestDto;
import com.student_success.dto.PredictionResponseDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class MLClientTest {

    private RestClient.Builder restClientBuilder;
    private MockRestServiceServer mockServer;
    private MLClient mlClient;

    @BeforeEach
    void setUp() {
        restClientBuilder = RestClient.builder();
        mockServer = MockRestServiceServer.bindTo(restClientBuilder).build();
        mlClient = new MLClient(restClientBuilder, "http://localhost:8000");
    }

    @Test
    void shouldReturnPredictionWhenMLServiceSucceeds() {
        mockServer.expect(requestTo("http://localhost:8000/predict/academic"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(
                        "{\"prediction\": 8.45, \"modelVersion\": \"academic-rf-v1\", \"confidenceNote\": \"High confidence\"}",
                        MediaType.APPLICATION_JSON
                ));

        PredictionRequestDto request = PredictionRequestDto.builder()
                .previousCgpa(new BigDecimal("8.00"))
                .attendancePct(new BigDecimal("90.00"))
                .internalAvg(new BigDecimal("85.00"))
                .dsaScore(new BigDecimal("88.00"))
                .dbmsScore(new BigDecimal("82.00"))
                .projectsCount(3)
                .internshipMonths(2)
                .build();

        PredictionResponseDto response = mlClient.predictAcademicPerformance(request);

        assertNotNull(response);
        assertEquals(new BigDecimal("8.45"), response.getPrediction());
        assertEquals("academic-rf-v1", response.getModelVersion());
        assertFalse(response.getIsFallback());
        mockServer.verify();
    }

    @Test
    void shouldReturnGracefulFallbackWhenMLServiceReturns500Error() {
        mockServer.expect(requestTo("http://localhost:8000/predict/academic"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));

        PredictionRequestDto request = PredictionRequestDto.builder()
                .previousCgpa(new BigDecimal("8.00"))
                .attendancePct(new BigDecimal("90.00"))
                .internalAvg(new BigDecimal("80.00"))
                .dsaScore(new BigDecimal("75.00"))
                .dbmsScore(new BigDecimal("70.00"))
                .projectsCount(2)
                .internshipMonths(1)
                .build();

        PredictionResponseDto response = mlClient.predictAcademicPerformance(request);

        assertNotNull(response);
        assertTrue(response.getIsFallback());
        assertEquals("academic-baseline-heuristic-v1", response.getModelVersion());
        assertEquals("ML service unavailable, using academic heuristic", response.getConfidenceNote());
        assertEquals(new BigDecimal("8.00"), response.getPrediction());
        mockServer.verify();
    }

    @Test
    void shouldReturnGracefulFallbackWhenMLServiceIsUnreachable() {
        MLClient unreachableClient = new MLClient(RestClient.builder(), "http://localhost:59999", 500, 500);

        PredictionRequestDto request = PredictionRequestDto.builder()
                .previousCgpa(new BigDecimal("7.50"))
                .internalAvg(new BigDecimal("70.00"))
                .build();

        PredictionResponseDto response = unreachableClient.predictAcademicPerformance(request);

        assertNotNull(response);
        assertTrue(response.getIsFallback());
        assertEquals("academic-baseline-heuristic-v1", response.getModelVersion());
        assertEquals("ML service unavailable, using academic heuristic", response.getConfidenceNote());
        assertEquals(new BigDecimal("7.35"), response.getPrediction());
    }

    @Test
    void shouldReturnPlacementPredictionWhenMLServiceSucceeds() {
        mockServer.expect(requestTo("http://localhost:8000/predict/placement"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(
                        "{\"prediction\": 85.00, \"modelVersion\": \"placement-rf-v1\", \"confidenceNote\": \"Good readiness\"}",
                        MediaType.APPLICATION_JSON
                ));

        PredictionRequestDto request = PredictionRequestDto.builder()
                .previousCgpa(new BigDecimal("8.00"))
                .dsaScore(new BigDecimal("85.00"))
                .dbmsScore(new BigDecimal("80.00"))
                .projectsCount(3)
                .internshipMonths(2)
                .build();

        PredictionResponseDto response = mlClient.predictPlacementReadiness(request);

        assertNotNull(response);
        assertEquals(new BigDecimal("85.00"), response.getPrediction());
        assertFalse(response.getIsFallback());
        mockServer.verify();
    }

    @Test
    void shouldReturnPlacementFallbackWhenMLServiceFails() {
        mockServer.expect(requestTo("http://localhost:8000/predict/placement"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));

        PredictionRequestDto request = PredictionRequestDto.builder()
                .previousCgpa(new BigDecimal("8.00"))
                .dsaScore(new BigDecimal("80.00"))
                .dbmsScore(new BigDecimal("70.00"))
                .projectsCount(2)
                .internshipMonths(1)
                .build();

        PredictionResponseDto response = mlClient.predictPlacementReadiness(request);

        assertNotNull(response);
        assertTrue(response.getIsFallback());
        assertEquals("placement-baseline-heuristic-v1", response.getModelVersion());
        assertEquals("ML service unavailable, using placement heuristic", response.getConfidenceNote());
        mockServer.verify();
    }
}