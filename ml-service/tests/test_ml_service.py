"""Comprehensive Test Suite for ML Microservice.

Tests Preprocessing, Model Predictor, and FastAPI Endpoints.
"""

import pytest
from fastapi.testclient import TestClient

from app import app
from src.predict import StudentSuccessPredictor
from src.preprocessing import FEATURE_COLUMNS, format_input_features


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
    """Tests data schema, camelCase to snake_case mapping, and validations."""

    def test_format_input_features_camel_case(self):
        payload = {
            "previousCgpa": 8.5,
            "attendancePct": 90.0,
            "internalAvg": 82.0,
            "dsaScore": 88.0,
            "dbmsScore": 85.0,
            "projectsCount": 4,
            "internshipMonths": 3,
        }
        df = format_input_features(payload)
        assert list(df.columns) == FEATURE_COLUMNS
        assert df["previous_cgpa"].iloc[0] == 8.5
        assert df["projects_count"].iloc[0] == 4.0

    def test_format_input_features_snake_case(self):
        payload = {
            "previous_cgpa": 7.2,
            "attendance_pct": 78.0,
            "internal_avg": 70.0,
            "dsa_score": 65.0,
            "dbms_score": 68.0,
            "projects_count": 2,
            "internship_months": 1,
        }
        df = format_input_features(payload)
        assert list(df.columns) == FEATURE_COLUMNS
        assert df["previous_cgpa"].iloc[0] == 7.2

    def test_missing_feature_raises_error(self):
        payload = {
            "previousCgpa": 8.0,
            "attendancePct": 90.0,
            # missing internalAvg, dsaScore, etc.
        }
        with pytest.raises(ValueError, match="Missing required feature"):
            format_input_features(payload)


class TestPredictor:
    """Tests model inference, output clamping, and metadata."""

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
        res = predictor.predict_academic(payload)
        assert "prediction" in res
        assert 0.0 <= res["prediction"] <= 10.0
        assert res["modelVersion"] == "academic-rf-v1.0"
        assert len(res["confidenceNote"]) > 0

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
        res = predictor.predict_placement(payload)
        assert "prediction" in res
        assert 0.0 <= res["prediction"] <= 100.0
        assert 0.0 <= res["placementProbability"] <= 1.0
        assert res["modelVersion"] == "placement-rf-v1.0"
        assert res["readinessCategory"] in [
            "High Placement Readiness",
            "Moderate Placement Readiness",
            "Developing Readiness",
            "High Priority Intervention",
        ]


class TestFastApiEndpoints:
    """Tests FastAPI HTTP REST endpoints."""

    def test_health_endpoint(self, client):
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["service"] == "student-success-ml"
        assert data["academicModelLoaded"] is True
        assert data["placementModelLoaded"] is True

    def test_predict_academic_success(self, client):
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
        assert data["modelVersion"] == "academic-rf-v1.0"
        assert "confidenceNote" in data

    def test_predict_placement_success(self, client):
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
        assert 0.0 <= data["placementProbability"] <= 1.0
        assert data["modelVersion"] == "placement-rf-v1.0"
        assert "readinessCategory" in data

    def test_predict_academic_validation_error(self, client):
        # Invalid CGPA (> 10.0)
        invalid_payload = {
            "previousCgpa": 12.5,
            "attendancePct": 85.0,
            "internalAvg": 75.0,
            "dsaScore": 80.0,
            "dbmsScore": 78.0,
            "projectsCount": 3,
            "internshipMonths": 2,
        }
        response = client.post("/predict/academic", json=invalid_payload)
        assert response.status_code == 422

    def test_predict_explainability_present(self, client):
        payload = {
            "previousCgpa": 7.8,
            "attendancePct": 85.0,
            "internalAvg": 75.0,
            "dsaScore": 80.0,
            "dbmsScore": 78.0,
            "projectsCount": 3,
            "internshipMonths": 2,
        }
        res_acad = client.post("/predict/academic", json=payload)
        assert res_acad.status_code == 200
        assert "featureAttributions" in res_acad.json()

        res_plac = client.post("/predict/placement", json=payload)
        assert res_plac.status_code == 200
        assert "featureAttributions" in res_plac.json()

    def test_metadata_endpoint(self, client):
        response = client.get("/metadata")
        assert response.status_code == 200
        assert isinstance(response.json(), dict)

