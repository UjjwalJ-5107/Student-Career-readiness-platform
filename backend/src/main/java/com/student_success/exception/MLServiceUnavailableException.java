package com.student_success.exception;

public class MLServiceUnavailableException extends RuntimeException {
    public MLServiceUnavailableException(String message) {
        super(message);
    }

    public MLServiceUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
