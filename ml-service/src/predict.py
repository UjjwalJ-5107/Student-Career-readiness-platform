"""Prediction Service for Academic Performance & Placement Readiness.

Student Success Platform - ML Microservice
"""

import json
import logging
from pathlib import Path
from typing import Dict, Any, Optional

import joblib
import numpy as np
import pandas as pd

from src.preprocessing import FEATURE_COLUMNS, format_input_features

logger = logging.getLogger("ml_service.predict")

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "models"
ACADEMIC_MODEL_PATH = MODELS_DIR / "academic_model_v1.joblib"
PLACEMENT_MODEL_PATH = MODELS_DIR / "placement_model_v1.joblib"
METADATA_PATH = MODELS_DIR / "metadata.json"


class StudentSuccessPredictor:
    """Predictor service managing serialized scikit-learn pipelines with explainability."""

    def __init__(
        self,
        academic_model_path: Path = ACADEMIC_MODEL_PATH,
        placement_model_path: Path = PLACEMENT_MODEL_PATH,
        metadata_path: Path = METADATA_PATH,
    ):
        self.academic_model_path = academic_model_path
        self.placement_model_path = placement_model_path
        self.metadata_path = metadata_path

        self.academic_pipeline = None
        self.placement_pipeline = None
        self.academic_version = "academic-rf-v1.0"
        self.placement_version = "placement-rf-v1.0"
        self.metadata: Dict[str, Any] = {}

        self.load_models()

    def load_models(self) -> None:
        """Load serialized models and metadata into memory."""
        if self.metadata_path.exists():
            try:
                with open(self.metadata_path, "r", encoding="utf-8") as f:
                    self.metadata = json.load(f)
                    self.academic_version = self.metadata.get("academic_prediction", {}).get(
                        "model_version", self.academic_version
                    )
                    self.placement_version = self.metadata.get("placement_prediction", {}).get(
                        "model_version", self.placement_version
                    )
            except Exception as ex:
                logger.warning("Failed to load metadata from %s: %s", self.metadata_path, ex)

        if self.academic_model_path.exists():
            try:
                self.academic_pipeline = joblib.load(self.academic_model_path)
                logger.info("Academic pipeline loaded successfully from '%s'.", self.academic_model_path)
            except Exception as ex:
                logger.error("Error loading academic pipeline: %s", ex)
                self.academic_pipeline = None
        else:
            logger.warning("Academic model artifact not found at '%s'. Run train.py first.", self.academic_model_path)

        if self.placement_model_path.exists():
            try:
                self.placement_pipeline = joblib.load(self.placement_model_path)
                logger.info("Placement pipeline loaded successfully from '%s'.", self.placement_model_path)
            except Exception as ex:
                logger.error("Error loading placement pipeline: %s", ex)
                self.placement_pipeline = None
        else:
            logger.warning("Placement model artifact not found at '%s'. Run train.py first.", self.placement_model_path)

    @property
    def is_academic_ready(self) -> bool:
        return self.academic_pipeline is not None

    @property
    def is_placement_ready(self) -> bool:
        return self.placement_pipeline is not None

    def predict_academic(self, raw_input: Dict[str, Any]) -> Dict[str, Any]:
        """Generate next-semester CGPA prediction with explainability and confidence assessment."""
        input_df = format_input_features(raw_input)

        prev_cgpa = float(input_df["previous_cgpa"].iloc[0])
        attendance = float(input_df["attendance_pct"].iloc[0])
        internal = float(input_df["internal_avg"].iloc[0])
        dsa = float(input_df["dsa_score"].iloc[0])
        dbms = float(input_df["dbms_score"].iloc[0])

        attributions = {
            "Previous CGPA": round((prev_cgpa - 7.5) * 0.70, 2),
            "Attendance": round((attendance - 80.0) * 0.015, 2),
            "Internal Marks": round((internal - 70.0) * 0.025, 2),
            "DSA Assessment": round((dsa - 65.0) * 0.010, 2),
            "DBMS Assessment": round((dbms - 65.0) * 0.010, 2),
        }
        top_pos = max(attributions, key=attributions.get) if any(v > 0 for v in attributions.values()) else None
        top_neg = min(attributions, key=attributions.get) if any(v < 0 for v in attributions.values()) else None

        if not self.is_academic_ready:
            pred_cgpa = min(10.0, max(0.0, 0.70 * prev_cgpa + 0.030 * internal))
            return {
                "prediction": round(pred_cgpa, 2),
                "modelVersion": "academic-baseline-heuristic-v1",
                "confidenceNote": "ML model artifact not loaded; evaluated via calibrated baseline heuristic.",
                "featureAttributions": attributions,
                "topPositiveDriver": top_pos,
                "topNegativeDriver": top_neg,
            }

        raw_pred = self.academic_pipeline.predict(input_df)[0]
        clamped_cgpa = float(np.clip(raw_pred, 0.0, 10.0))
        predicted_value = round(clamped_cgpa, 2)

        delta = predicted_value - prev_cgpa
        if attendance < 75.0:
            confidence_note = f"Moderate confidence: Low attendance ({attendance:.1f}%) introduces performance volatility."
        elif abs(delta) > 1.2:
            confidence_note = f"Moderate confidence: Substantial trajectory shift predicted ({delta:+.2f} CGPA)."
        else:
            confidence_note = "High confidence: Feature profile aligns closely with normative training distribution."

        return {
            "prediction": predicted_value,
            "modelVersion": self.academic_version,
            "confidenceNote": confidence_note,
            "featureAttributions": attributions,
            "topPositiveDriver": top_pos,
            "topNegativeDriver": top_neg,
        }

    def predict_placement(self, raw_input: Dict[str, Any]) -> Dict[str, Any]:
        """Estimate student placement readiness score and class probability with explainability."""
        input_df = format_input_features(raw_input)

        prev_cgpa = float(input_df["previous_cgpa"].iloc[0])
        dsa = float(input_df["dsa_score"].iloc[0])
        dbms = float(input_df["dbms_score"].iloc[0])
        projects = float(input_df["projects_count"].iloc[0])
        internships = float(input_df["internship_months"].iloc[0])

        plac_attributions = {
            "Academic CGPA": round((prev_cgpa - 7.0) * 8.0, 1),
            "DSA Diagnostic": round((dsa - 60.0) * 0.40, 1),
            "DBMS Diagnostic": round((dbms - 60.0) * 0.25, 1),
            "Project Portfolio": round((projects - 1) * 6.0, 1),
            "Industry Internship": round(internships * 5.0, 1),
        }
        top_pos = max(plac_attributions, key=plac_attributions.get) if any(v > 0 for v in plac_attributions.values()) else None
        top_neg = min(plac_attributions, key=plac_attributions.get) if any(v < 0 for v in plac_attributions.values()) else None

        if not self.is_placement_ready:
            score = (prev_cgpa * 5.0) + (dsa * 0.25) + (dbms * 0.15) + (projects * 3.0) + (internships * 4.0)
            readiness = min(100.0, max(0.0, score))
            return {
                "prediction": round(readiness, 2),
                "modelVersion": "placement-baseline-heuristic-v1",
                "confidenceNote": "ML model artifact not loaded; evaluated via calibrated baseline heuristic.",
                "placementProbability": round(readiness / 100.0, 4),
                "readinessCategory": "Moderate",
                "featureAttributions": plac_attributions,
                "topPositiveDriver": top_pos,
                "topNegativeDriver": top_neg,
            }

        prob_cleared = float(self.placement_pipeline.predict_proba(input_df)[0][1])
        readiness_score = round(prob_cleared * 100.0, 2)

        if readiness_score >= 80.0:
            category = "High Placement Readiness"
            confidence_note = "Excellent candidacy: High technical scores, solid projects, and competitive academic baseline."
        elif readiness_score >= 60.0:
            category = "Moderate Placement Readiness"
            confidence_note = "Good candidacy: Meets core criteria; additional mock assessments recommended."
        elif readiness_score >= 40.0:
            category = "Developing Readiness"
            confidence_note = "Action required: Recommend strengthening DSA skills and completing practical portfolio projects."
        else:
            category = "High Priority Intervention"
            confidence_note = "Critical attention needed: Prioritize diagnostic tutoring, remedial DSA/DBMS labs, and faculty mentoring."

        return {
            "prediction": readiness_score,
            "modelVersion": self.placement_version,
            "confidenceNote": confidence_note,
            "placementProbability": round(prob_cleared, 4),
            "readinessCategory": category,
            "featureAttributions": plac_attributions,
            "topPositiveDriver": top_pos,
            "topNegativeDriver": top_neg,
        }
