"""Test Suite for Student Success Platform ML Microservice (Sections 1 & 2)."""

import pytest
import numpy as np
from fastapi.testclient import TestClient

from app import app
from src.evaluate import evaluate_classification, evaluate_regression
from src.predict import AcademicPlacementPredictor
from src.preprocessing import FEATURE_COLUMNS, parse_student_feature_payload


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(scope="module")
def predictor():
    return AcademicPlacementPredictor()


class TestPreprocessing:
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

    def test_missing_feature_raises_error(self):
        with pytest.raises(ValueError, match="Missing required student feature"):
            parse_student_feature_payload({"previousCgpa": 7.5})


class TestEvaluationMetrics:
    def test_regression_metrics(self):
        y_true = np.array([7.0, 8.0, 9.0, 6.0])
        y_pred = np.array([7.1, 7.9, 9.2, 5.8])
        metrics = evaluate_regression(y_true, y_pred)
        assert metrics["pearson_r"] > 0.90

    def test_classification_metrics(self):
        y_true = np.array([1, 1, 0, 0, 1, 0])
        y_pred = np.array([1, 1, 0, 1, 1, 0])
        y_prob = np.array([0.9, 0.8, 0.2, 0.6, 0.85, 0.1])
        metrics = evaluate_classification(y_true, y_pred, y_prob)
        assert metrics["sensitivity"] == 1.0
        assert 0.0 <= metrics["specificity"] <= 1.0


class TestPredictor:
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
        assert 0.0 <= result["prediction"] <= 10.0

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
        assert 0.0 <= result["prediction"] <= 100.0
        assert 0.0 <= result["placementProbability"] <= 1.0


class TestFastApiEndpoints:
    def test_health_endpoint(self, client):
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["edition"] == "academic-placement"
        assert data["academicModelLoaded"] is True
        assert data["placementModelLoaded"] is True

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
        assert 0.0 <= data["prediction"] <= 10.0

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
        assert 0.0 <= data["prediction"] <= 100.0
        assert "readinessCategory" in data

    def test_get_benchmarks_endpoint(self, client):
        response = client.get("/models/benchmark")
        assert response.status_code == 200
        data = response.json()
        assert "category_1_academic_regression" in data
        assert "category_2_placement_classification" in data
