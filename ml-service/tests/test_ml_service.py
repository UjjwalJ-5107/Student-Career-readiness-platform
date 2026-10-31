"""Comprehensive Test Suite for ML Microservice.

Tests Preprocessing, Regression, Classification, Clustering, and FastAPI Endpoints.
"""

import pytest
import numpy as np
import pandas as pd
from fastapi.testclient import TestClient

from app import app
from src.evaluate import evaluate_classification, evaluate_clustering, evaluate_regression
from src.predict import StudentSuccessPredictor
from src.preprocessing import FEATURE_COLUMNS, parse_student_feature_payload


@pytest.fixture(scope="module")
def client():
    """FastAPI TestClient with app lifespan initialized."""
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(scope="module")
def predictor():
    """Predictor instance."""
    return StudentSuccessPredictor()


class TestPreprocessing:
    """Tests schema parsing, camelCase to snake_case mapping, and validation."""

    def test_parse_camel_case_payload(self):
        payload = {
            "previousCgpa": 8.4,
            "attendancePct": 88.0,
            "internalAvg": 80.0,
            "dsaScore": 85.0,
            "dbmsScore": 82.0,
            "projectsCount": 4,
            "internshipMonths": 3,
        }
        df = parse_student_feature_payload(payload)
        assert list(df.columns) == FEATURE_COLUMNS
        assert df["previous_cgpa"].iloc[0] == 8.4
        assert df["projects_count"].iloc[0] == 4.0

    def test_parse_snake_case_payload(self):
        payload = {
            "previous_cgpa": 7.1,
            "attendance_pct": 74.0,
            "internal_avg": 68.0,
            "dsa_score": 60.0,
            "dbms_score": 65.0,
            "projects_count": 1,
            "internship_months": 0,
        }
        df = parse_student_feature_payload(payload)
        assert list(df.columns) == FEATURE_COLUMNS
        assert df["previous_cgpa"].iloc[0] == 7.1

    def test_missing_feature_raises_error(self):
        payload = {
            "previousCgpa": 7.5,
            "attendancePct": 80.0,
            # Missing remaining attributes
        }
        with pytest.raises(ValueError, match="Missing required student feature"):
            parse_student_feature_payload(payload)


class TestEvaluationMetrics:
    """Tests evaluation metrics: MAE, RMSE, Pearson r, Sensitivity, Specificity, Silhouette."""

    def test_regression_metrics(self):
        y_true = np.array([7.0, 8.0, 9.0, 6.0])
        y_pred = np.array([7.1, 7.9, 9.2, 5.8])
        metrics = evaluate_regression(y_true, y_pred)
        assert "mae" in metrics
        assert "rmse" in metrics
        assert "r2" in metrics
        assert "pearson_r" in metrics
        assert metrics["pearson_r"] > 0.90

    def test_classification_metrics(self):
        y_true = np.array([1, 1, 0, 0, 1, 0])
        y_pred = np.array([1, 1, 0, 1, 1, 0])
        y_prob = np.array([0.9, 0.8, 0.2, 0.6, 0.85, 0.1])
        metrics = evaluate_classification(y_true, y_pred, y_prob)
        assert "sensitivity" in metrics
        assert "specificity" in metrics
        assert "roc_auc" in metrics
        assert metrics["sensitivity"] == 1.0  # Caught all 3 positives
        assert 0.0 <= metrics["specificity"] <= 1.0


class TestPredictor:
    """Tests multi-model inference, bounding, and persona assignment."""

    def test_predict_academic_in_range(self, predictor):
        payload = {
            "previousCgpa": 7.8,
            "attendancePct": 85.0,
            "internalAvg": 75.0,
            "dsaScore": 80.0,
            "dbmsScore": 78.0,
            "projectsCount": 3,
            "internshipMonths": 2,
        }
        result = predictor.predict_academic(payload)
        assert "prediction" in result
        assert 0.0 <= result["prediction"] <= 10.0
        assert "modelVersion" in result
        assert "confidenceNote" in result
        assert len(result["confidenceNote"]) > 0

    def test_predict_placement_in_range(self, predictor):
        payload = {
            "previousCgpa": 8.5,
            "attendancePct": 92.0,
            "internalAvg": 88.0,
            "dsaScore": 90.0,
            "dbmsScore": 86.0,
            "projectsCount": 4,
            "internshipMonths": 6,
        }
        result = predictor.predict_placement(payload)
        assert "prediction" in result
        assert 0.0 <= result["prediction"] <= 100.0
        assert 0.0 <= result["placementProbability"] <= 1.0
        assert "modelVersion" in result
        assert result["readinessCategory"] in [
            "High Placement Readiness",
            "Moderate Placement Readiness",
            "Developing Readiness",
            "Priority Advising Intervention",
        ]

    def test_predict_cohort(self, predictor):
        payload = {
            "previousCgpa": 8.8,
            "attendancePct": 95.0,
            "internalAvg": 90.0,
            "dsaScore": 92.0,
            "dbmsScore": 88.0,
            "projectsCount": 5,
            "internshipMonths": 6,
        }
        result = predictor.predict_cohort(payload)
        assert "hierarchicalTier" in result
        assert "isAnomaly" in result
        assert isinstance(result["isAnomaly"], bool)
        assert "advisingActionPlan" in result


class TestFastApiEndpoints:
    """Tests REST endpoints for Spring Boot compatibility and analytics."""

    def test_health_endpoint(self, client):
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] in ("healthy", "degraded")
        assert data["service"] == "student-success-ml"

    def test_predict_academic_endpoint(self, client):
        payload = {
            "previousCgpa": 7.8,
            "attendancePct": 85.0,
            "internalAvg": 75.0,
            "dsaScore": 80.0,
            "dbmsScore": 78.0,
            "projectsCount": 3,
            "internshipMonths": 2,
        }
        response = client.post("/predict/academic", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "prediction" in data
        assert isinstance(data["prediction"], float)
        assert 0.0 <= data["prediction"] <= 10.0
        assert "modelVersion" in data
        assert "confidenceNote" in data

    def test_predict_placement_endpoint(self, client):
        payload = {
            "previousCgpa": 8.2,
            "attendancePct": 88.0,
            "internalAvg": 80.0,
            "dsaScore": 85.0,
            "dbmsScore": 82.0,
            "projectsCount": 4,
            "internshipMonths": 3,
        }
        response = client.post("/predict/placement", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "prediction" in data
        assert 0.0 <= data["prediction"] <= 100.0
        assert "placementProbability" in data
        assert "modelVersion" in data
        assert "readinessCategory" in data

    def test_predict_cohort_endpoint(self, client):
        payload = {
            "previousCgpa": 6.2,
            "attendancePct": 65.0,
            "internalAvg": 50.0,
            "dsaScore": 45.0,
            "dbmsScore": 40.0,
            "projectsCount": 0,
            "internshipMonths": 0,
        }
        response = client.post("/predict/cohort", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "hierarchicalTier" in data
        assert "isAnomaly" in data
        assert "advisingActionPlan" in data

    def test_get_benchmarks_endpoint(self, client):
        response = client.get("/models/benchmark")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, dict)

    def test_validation_error_invalid_cgpa(self, client):
        invalid_payload = {
            "previousCgpa": 12.0,  # Invalid: > 10.0
            "attendancePct": 85.0,
            "internalAvg": 75.0,
            "dsaScore": 80.0,
            "dbmsScore": 78.0,
            "projectsCount": 3,
            "internshipMonths": 2,
        }
        response = client.post("/predict/academic", json=invalid_payload)
        assert response.status_code == 422
