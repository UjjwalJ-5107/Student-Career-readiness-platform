"""Inference Service for Academic Forecasting and Placement Readiness.

Student Success Platform - ML Microservice (Sections 1 & 2: Academic & Placement)
"""

import json
import logging
from pathlib import Path
from typing import Any, Dict
import numpy as np

from src.preprocessing import FEATURE_COLUMNS, parse_student_feature_payload

logger = logging.getLogger("ml_service.predict")

PROJECT_ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = PROJECT_ROOT / "models"
ACADEMIC_MODEL_PATH = MODELS_DIR / "academic_model_v1.joblib"
PLACEMENT_MODEL_PATH = MODELS_DIR / "placement_model_v1.joblib"
BENCHMARKS_JSON_PATH = MODELS_DIR / "model_benchmarks.json"


class AcademicPlacementPredictor:
    """Predictor managing trained Academic Regression & Placement Classification models."""

    def __init__(
        self,
        academic_model_path: Path = ACADEMIC_MODEL_PATH,
        placement_model_path: Path = PLACEMENT_MODEL_PATH,
        benchmarks_path: Path = BENCHMARKS_JSON_PATH,
    ):
        self.academic_model_path = academic_model_path
        self.placement_model_path = placement_model_path
        self.benchmarks_path = benchmarks_path

        self.academic_pipeline = None
        self.placement_pipeline = None

        self.academic_version = "academic-ridge-poly-v1.0"
        self.placement_version = "placement-rf-v1.0"
        self.academic_model_type = "Polynomial Ridge Regression"

        self.benchmarks_data: Dict[str, Any] = {}
        self.load_models()

    def load_models(self) -> None:
        """Load trained models and benchmark records from disk into memory."""
        import joblib

        if self.benchmarks_path.exists():
            try:
                with open(self.benchmarks_path, "r", encoding="utf-8") as f:
                    self.benchmarks_data = json.load(f)
                    self.academic_version = self.benchmarks_data.get(
                        "category_1_academic_regression", {}
                    ).get("selected_winner", self.academic_version)
                    self.placement_version = self.benchmarks_data.get(
                        "category_2_placement_classification", {}
                    ).get("selected_winner", self.placement_version)
                    if self.academic_version == "academic-ridge-v1.0":
                        self.academic_model_type = "Linear Ridge Regression"
            except Exception as ex:
                logger.warning("Could not read benchmarks JSON: %s", ex)

        if self.academic_model_path.exists():
            try:
                self.academic_pipeline = joblib.load(self.academic_model_path)
                logger.info("Academic pipeline loaded from '%s'.", self.academic_model_path)
            except Exception as ex:
                logger.error("Failed loading academic pipeline: %s", ex)
                self.academic_pipeline = None
        else:
            logger.warning("Academic model artifact not found at '%s'.", self.academic_model_path)

        if self.placement_model_path.exists():
            try:
                self.placement_pipeline = joblib.load(self.placement_model_path)
                logger.info("Placement pipeline loaded from '%s'.", self.placement_model_path)
            except Exception as ex:
                logger.error("Failed loading placement pipeline: %s", ex)
                self.placement_pipeline = None
        else:
            logger.warning("Placement model artifact not found at '%s'.", self.placement_model_path)

    @property
    def is_academic_ready(self) -> bool:
        return self.academic_pipeline is not None

    @property
    def is_placement_ready(self) -> bool:
        return self.placement_pipeline is not None

    def predict_academic(self, raw_payload: Dict[str, Any]) -> Dict[str, Any]:
        """Generate next-semester CGPA prediction with advisor explanation."""
        input_df = parse_student_feature_payload(raw_payload)

        if not self.is_academic_ready:
            prev_cgpa = float(input_df["previous_cgpa"].iloc[0])
            internal_avg = float(input_df["internal_avg"].iloc[0])
            fallback_cgpa = min(10.0, max(0.0, 0.70 * prev_cgpa + 0.030 * internal_avg))
            return {
                "prediction": round(fallback_cgpa, 2),
                "modelVersion": "academic-baseline-heuristic-v1",
                "confidenceNote": "ML service in heuristic fallback mode; model training pending.",
                "modelType": "Baseline Heuristic",
            }

        raw_prediction = float(self.academic_pipeline.predict(input_df)[0])
        bounded_prediction = round(float(np.clip(raw_prediction, 0.0, 10.0)), 2)

        prev_cgpa = float(input_df["previous_cgpa"].iloc[0])
        attendance = float(input_df["attendance_pct"].iloc[0])
        cgpa_delta = bounded_prediction - prev_cgpa

        if attendance < 75.0:
            confidence_note = (
                f"Moderate confidence: Attendance is below mandatory threshold ({attendance:.1f}%); "
                f"risk of attendance shortage penalty."
            )
        elif abs(cgpa_delta) > 1.20:
            direction = "improvement" if cgpa_delta > 0 else "decline"
            confidence_note = (
                f"Moderate confidence: Substantial trajectory {direction} predicted ({cgpa_delta:+.2f} CGPA)."
            )
        else:
            confidence_note = "High confidence: Feature profile aligns with normative academic distribution."

        return {
            "prediction": bounded_prediction,
            "modelVersion": self.academic_version,
            "confidenceNote": confidence_note,
            "modelType": self.academic_model_type,
        }

    def predict_placement(self, raw_payload: Dict[str, Any]) -> Dict[str, Any]:
        """Estimate career placement readiness score (0-100) and qualification tier."""
        input_df = parse_student_feature_payload(raw_payload)

        if not self.is_placement_ready:
            prev_cgpa = float(input_df["previous_cgpa"].iloc[0])
            dsa = float(input_df["dsa_score"].iloc[0])
            dbms = float(input_df["dbms_score"].iloc[0])
            projects = float(input_df["projects_count"].iloc[0])
            internships = float(input_df["internship_months"].iloc[0])
            fallback_score = min(
                100.0,
                max(0.0, prev_cgpa * 5.0 + dsa * 0.25 + dbms * 0.15 + projects * 3.0 + internships * 4.0),
            )
            return {
                "prediction": round(fallback_score, 2),
                "modelVersion": "placement-baseline-heuristic-v1",
                "confidenceNote": "ML service in heuristic fallback mode; model training pending.",
                "placementProbability": round(fallback_score / 100.0, 4),
                "readinessCategory": "Moderate",
                "topPredictors": [],
            }

        probability_cleared = float(self.placement_pipeline.predict_proba(input_df)[0][1])
        readiness_score = round(probability_cleared * 100.0, 2)

        if readiness_score >= 75.0:
            category = "High Placement Readiness"
            confidence_note = "Strong candidate: High technical proficiency and verified hands-on project depth."
        elif readiness_score >= 55.0:
            category = "Moderate Placement Readiness"
            confidence_note = "Good baseline: Meets core technical standards; recommend mock interview practice."
        elif readiness_score >= 40.0:
            category = "Developing Readiness"
            confidence_note = "Action required: Recommend strengthening DSA skills and completing practical portfolio projects."
        else:
            category = "Priority Advising Intervention"
            confidence_note = "Critical attention needed: Schedule diagnostic tutoring and practical lab mentoring."

        top_predictors = []
        try:
            classifier = self.placement_pipeline.named_steps.get("classifier")
            if hasattr(classifier, "feature_importances_"):
                importances = list(zip(FEATURE_COLUMNS, classifier.feature_importances_))
                importances.sort(key=lambda x: x[1], reverse=True)
                top_predictors = [f"{feat} ({weight:.1%})" for feat, weight in importances[:3]]
        except Exception:
            pass

        return {
            "prediction": readiness_score,
            "modelVersion": self.placement_version,
            "confidenceNote": confidence_note,
            "placementProbability": round(probability_cleared, 4),
            "readinessCategory": category,
            "topPredictors": top_predictors,
        }
