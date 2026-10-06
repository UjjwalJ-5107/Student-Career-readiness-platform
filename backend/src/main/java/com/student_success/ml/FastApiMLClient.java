package com.student_success.ml;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestClient;

/**
 * Backwards compatible adapter extending MLClient.
 */
public class FastApiMLClient extends MLClient {

    public FastApiMLClient(
            RestClient.Builder restClientBuilder,
            @Value("${integration.ml-service.base-url:http://localhost:8000}") String baseUrl) {
        super(restClientBuilder, baseUrl, 3000, 3000);
    }

    public FastApiMLClient(
            RestClient.Builder restClientBuilder,
            String baseUrl,
            int connectTimeoutMs,
            int readTimeoutMs) {
        super(restClientBuilder, baseUrl, connectTimeoutMs, readTimeoutMs);
    }
}

