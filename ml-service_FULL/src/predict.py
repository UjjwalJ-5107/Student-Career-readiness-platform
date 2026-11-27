"""Inference Service for Academic Forecasting, Placement Readiness, and Student Personas.

Student Success Platform - ML Microservice

This module manages loaded scikit-learn models:
1. Academic Performance Pipeline (Ridge or Polynomial Ridge)
2. Placement Qualification Pipeline (Support Vector Machine or Random Forest)
3. Student Cohort & Anomaly Model (Hierarchical Tiers + DBSCAN Density Outlier Detection)
"""

import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional
import numpy as np
import pandas as pd

from src.preprocessing import FEATURE_COLUMNS, parse_student_feature_payload

logger = logging.getLogger("ml_service.predict")

PROJECT_ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = PROJECT_ROOT / "models"
ACADEMIC_MODEL_PATH = MODELS_DIR / "academic_model_v1.joblib"
PLACEMENT_MODEL_PATH = MODELS_DIR / "placement_model_v1.joblib"
CLUSTERING_MODEL_PATH = MODELS_DIR / "clustering_model_v1.joblib"
BENCHMARKS_JSON_PATH = MODELS_DIR / "model_benchmarks.json"


class StudentSuccessPredictor:
    """Production predictor managing trained pipelines and providing human-readable explanations."""

    def __init__(
        self,
        academic_model_path: Path = ACADEMIC_MODEL_PATH,
        placement_model_path: Path = PLACEMENT_MODEL_PATH,
        clustering_model_path: Path = CLUSTERING_MODEL_PATH,
        benchmarks_path: Path = BENCHMARKS_JSON_PATH,
    ):
        self.academic_model_path = academic_model_path
        self.placement_model_path = placement_model_path
        self.clustering_model_path = clustering_model_path
        self.benchmarks_path = benchmarks_path

        self.academic_pipeline = None
        self.placement_pipeline = None
        self.clustering_artifact = None

        self.academic_version = "academic-ridge-poly-v1.0"
        self.placement_version = "placement-rf-v1.0"
        self.academic_model_type = "Polynomial Ridge Regression"
        self.placement_model_type = "Random Forest Classifier"

        self.benchmarks_data: Dict[str, Any] = {}
        self.load_models()

    def load_models(self) -> None:
        """Load trained models and benchmark records from disk into memory."""
        import joblib

        # 1. Load benchmark record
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
            except Exception as ex:
                logger.warning("Could not read benchmarks JSON: %s", ex)

        # 2. Load Academic Pipeline
        if self.academic_model_path.exists():
            try:
                self.academic_pipeline = joblib.load(self.academic_model_path)
                logger.info("Academic pipeline successfully loaded from '%s'.", self.academic_model_path)
            except Exception as ex:
                logger.error("Failed loading academic pipeline: %s", ex)
                self.academic_pipeline = None
        else:
            logger.warning("Academic model artifact not found at '%s'.", self.academic_model_path)

        # 3. Load Placement Pipeline
        if self.placement_model_path.exists():
            try:
                self.placement_pipeline = joblib.load(self.placement_model_path)
                logger.info("Placement pipeline successfully loaded from '%s'.", self.placement_model_path)
            except Exception as ex:
                logger.error("Failed loading placement pipeline: %s", ex)
                self.placement_pipeline = None
        else:
            logger.warning("Placement model artifact not found at '%s'.", self.placement_model_path)

        # 4. Load Clustering Artifact
        if self.clustering_model_path.exists():
            try:
                self.clustering_artifact = joblib.load(self.clustering_model_path)
                logger.info("Clustering artifact successfully loaded from '%s'.", self.clustering_model_path)
            except Exception as ex:
                logger.error("Failed loading clustering artifact: %s", ex)
                self.clustering_artifact = None
        else:
            logger.warning("Clustering artifact not found at '%s'.", self.clustering_model_path)

    @property
    def is_academic_ready(self) -> bool:
        return self.academic_pipeline is not None

    @property
    def is_placement_ready(self) -> bool:
        return self.placement_pipeline is not None

    @property
    def is_clustering_ready(self) -> bool:
        return self.clustering_artifact is not None

    # =================================================================
    # Academic Forecast
    # =================================================================

    def predict_academic(self, raw_payload: Dict[str, Any]) -> Dict[str, Any]:
        """Generate next-semester CGPA prediction with advisor explanation.

        Strictly maintains Spring Boot PredictionResponseDto contract:
        {
            "prediction": float,
            "modelVersion": str,
            "confidenceNote": str
        }
        """
        input_df = parse_student_feature_payload(raw_payload)

        if not self.is_academic_ready:
            # Fallback heuristic calculation if models are offline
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

        # Human-readable confidence notes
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

    # =================================================================
    # Placement Readiness
    # =================================================================

    def predict_placement(self, raw_payload: Dict[str, Any]) -> Dict[str, Any]:
        """Estimate career placement readiness score (0-100) and qualification tier.

        Strictly maintains Spring Boot PredictionResponseDto compatibility:
        {
            "prediction": float (readiness score: 0.00 - 100.00),
            "modelVersion": str,
            "confidenceNote": str,
            "placementProbability": float,
            "readinessCategory": str,
            "topPredictors": list
        }
        """
        input_df = parse_student_feature_payload(raw_payload)

        if not self.is_placement_ready:
            # Fallback heuristic calculation
            prev_cgpa = float(input_df["previous_cgpa"].iloc[0])
            dsa = float(input_df["dsa_score"].iloc[0])
            dbms = float(input_df["dbms_score"].iloc[0])
            projects = float(input_df["projects_count"].iloc[0])
            internships = float(input_df["internship_months"].iloc[0])
            fallback_score = min(100.0, max(0.0, prev_cgpa * 5.0 + dsa * 0.25 + dbms * 0.15 + projects * 3.0 + internships * 4.0))
            return {
                "prediction": round(fallback_score, 2),
                "modelVersion": "placement-baseline-heuristic-v1",
                "confidenceNote": "ML service in heuristic fallback mode; model training pending.",
                "placementProbability": round(fallback_score / 100.0, 4),
                "readinessCategory": "Moderate",
                "topPredictors": [],
            }

        # Predict probability from winning model
        probability_cleared = float(self.placement_pipeline.predict_proba(input_df)[0][1])
        readiness_score = round(probability_cleared * 100.0, 2)

        # Human-readable readiness categories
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

        # Extract top predictive features if Random Forest is deployed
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

    # =================================================================
    # Cohort Discovery & Anomaly Detection
    # =================================================================

    def predict_cohort(self, raw_payload: Dict[str, Any]) -> Dict[str, Any]:
        """Assign student to an unsupervised advising tier and evaluate anomaly status.

        Outputs:
        {
            "hierarchicalTier": str,
            "isAnomaly": bool,
            "dbscanCluster": int,
            "advisingActionPlan": str
        }
        """
        input_df = parse_student_feature_payload(raw_payload)

        if not self.is_clustering_ready:
            return {
                "hierarchicalTier": "Standard Advising Cohort",
                "isAnomaly": False,
                "dbscanCluster": 0,
                "advisingActionPlan": "General periodic academic counseling.",
            }

        preprocessor = self.clustering_artifact["preprocessor"]
        hier_centroids = self.clustering_artifact["hierarchical_centroids"]
        hier_tier_mapping = self.clustering_artifact["hierarchical_tier_mapping"]
        dbscan_centroids = self.clustering_artifact.get("dbscan_centroids", {})
        dbscan_eps = self.clustering_artifact.get("dbscan_eps", 1.35)

        # Standardize query vector
        x_scaled = preprocessor.transform(input_df)[0]

        # 1. Hierarchical Progression Tier (Closest centroid)
        best_cluster_id = None
        min_distance = float("inf")
        for cluster_id, centroid_coords in hier_centroids.items():
            dist = float(np.linalg.norm(x_scaled - np.array(centroid_coords)))
            if dist < min_distance:
                min_distance = dist
                best_cluster_id = int(cluster_id)

        tier_info = hier_tier_mapping.get(best_cluster_id, {})
        tier_name = tier_info.get("tier_name", f"Cluster {best_cluster_id}")

    # Action plan mapping
        if "Tier 1" in tier_name:
            action_plan = "Fast-track for Tier-1 company mock technical interviews and hackathon leadership."
        elif "Tier 2" in tier_name:
            action_plan = "Encourage building full-stack portfolio projects and advanced algorithmic prep."
        elif "Tier 3" in tier_name:
            action_plan = "Bridge internal examination theory gap while maintaining practical strengths."
        else:
            action_plan = "Schedule mandatory weekly faculty counseling and diagnostic lab remediation."

        # 2. DBSCAN Anomaly Detection (Is distance to any dense cluster core > eps?)
        is_anomaly = True
        closest_dbscan_cluster = -1
        if dbscan_centroids:
            for cluster_id, centroid_coords in dbscan_centroids.items():
                dist = float(np.linalg.norm(x_scaled - np.array(centroid_coords)))
                if dist <= dbscan_eps * 1.30:  # Within neighborhood boundary
                    is_anomaly = False
                    closest_dbscan_cluster = cluster_id
                    break

        if is_anomaly:
            action_plan += " [ALERT: Statistical anomaly detected - unusual trajectory discordance.]"

        return {
            "hierarchicalTier": tier_name,
            "isAnomaly": is_anomaly,
            "dbscanCluster": closest_dbscan_cluster,
            "advisingActionPlan": action_plan,
        }
