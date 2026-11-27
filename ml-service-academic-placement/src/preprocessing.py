"""Data Preprocessing, Synthetic Student Generation, and Pipeline Construction.

Student Success Platform - ML Microservice (Sections 1 & 2: Academic & Placement)
"""

import logging
from typing import Any, Dict, List
import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

logger = logging.getLogger("ml_service.preprocessing")

FEATURE_COLUMNS: List[str] = [
    "previous_cgpa",
    "attendance_pct",
    "internal_avg",
    "dsa_score",
    "dbms_score",
    "projects_count",
    "internship_months",
]

ACADEMIC_TARGET: str = "next_cgpa"
PLACEMENT_TARGET: str = "placement_cleared"

API_KEY_MAPPING: Dict[str, str] = {
    "previousCgpa": "previous_cgpa",
    "attendancePct": "attendance_pct",
    "internalAvg": "internal_avg",
    "dsaScore": "dsa_score",
    "dbmsScore": "dbms_score",
    "projectsCount": "projects_count",
    "internshipMonths": "internship_months",
    "previous_cgpa": "previous_cgpa",
    "attendance_pct": "attendance_pct",
    "internal_avg": "internal_avg",
    "dsa_score": "dsa_score",
    "dbms_score": "dbms_score",
    "projects_count": "projects_count",
    "internship_months": "internship_months",
}


def generate_synthetic_student_data(
    number_of_students: int = 1000,
    random_seed: int = 42,
) -> pd.DataFrame:
    """Generate a realistic synthetic student cohort for academic & placement models."""
    rng = np.random.default_rng(random_seed)

    previous_cgpa = np.clip(rng.normal(loc=7.30, scale=1.15, size=number_of_students), 4.20, 9.90)
    attendance_pct = np.clip(
        52.0 + (previous_cgpa - 4.0) * 5.6 + rng.normal(loc=0.0, scale=7.5, size=number_of_students),
        45.0,
        100.0,
    )
    internal_avg = np.clip(
        36.0 + (previous_cgpa - 4.0) * 7.2 + (attendance_pct - 50.0) * 0.22 + rng.normal(loc=0.0, scale=6.0, size=number_of_students),
        35.0,
        100.0,
    )
    dsa_score = np.clip(
        32.0 + (previous_cgpa - 4.0) * 6.6 + rng.normal(loc=0.0, scale=13.0, size=number_of_students),
        20.0,
        100.0,
    )
    dbms_score = np.clip(
        34.0 + (previous_cgpa - 4.0) * 6.2 + rng.normal(loc=0.0, scale=12.0, size=number_of_students),
        25.0,
        100.0,
    )
    project_propensity = np.clip(1.3 + (previous_cgpa - 5.0) * 0.35 + (dsa_score - 40.0) * 0.02, 0.5, 5.0)
    projects_count = np.clip(rng.poisson(lam=project_propensity), 0, 8)

    internship_logits = -3.8 + 0.32 * previous_cgpa + 0.022 * dsa_score + 0.30 * projects_count
    internship_prob = 1.0 / (1.0 + np.exp(-internship_logits))
    has_internship = rng.random(number_of_students) < internship_prob
    internship_months = np.zeros(number_of_students, dtype=int)
    duration_options = np.array([1, 2, 3, 6, 9, 12])
    duration_weights = np.array([0.15, 0.35, 0.30, 0.15, 0.03, 0.02])
    internship_months[has_internship] = rng.choice(
        duration_options, size=int(np.sum(has_internship)), p=duration_weights
    )

    attendance_deficit = np.maximum(0.0, 75.0 - attendance_pct)
    attendance_surplus = np.maximum(0.0, attendance_pct - 75.0)
    attendance_penalty = -0.55 * np.power(attendance_deficit / 20.0, 1.4) + 0.008 * attendance_surplus

    technical_synergy = np.where(
        (dsa_score >= 70.0) & (dbms_score >= 70.0),
        0.25,
        -0.15 * (np.maximum(0.0, 70.0 - np.minimum(dsa_score, dbms_score)) / 30.0),
    )

    expected_cgpa = (
        0.68 * previous_cgpa
        + 0.022 * internal_avg
        + 0.65
        + attendance_penalty
        + technical_synergy
    )
    next_cgpa = np.clip(expected_cgpa + rng.normal(loc=0.0, scale=0.18, size=number_of_students), 0.0, 10.0)

    latent_placement_score = (
        -4.90
        + 0.38 * previous_cgpa
        + 0.023 * dsa_score
        + 0.017 * dbms_score
        + 0.30 * projects_count
        + 0.22 * internship_months
        + 0.010 * (attendance_pct - 60.0)
    )
    clearance_probability = 1.0 / (1.0 + np.exp(-latent_placement_score))
    placement_cleared = (rng.random(number_of_students) < clearance_probability).astype(int)

    dataframe = pd.DataFrame({
        "previous_cgpa": np.round(previous_cgpa, 2),
        "attendance_pct": np.round(attendance_pct, 1),
        "internal_avg": np.round(internal_avg, 1),
        "dsa_score": np.round(dsa_score, 1),
        "dbms_score": np.round(dbms_score, 1),
        "projects_count": projects_count.astype(int),
        "internship_months": internship_months.astype(int),
        "next_cgpa": np.round(next_cgpa, 2),
        "placement_cleared": placement_cleared,
    })

    logger.info("Successfully generated %d synthetic student records.", len(dataframe))
    return dataframe


def build_linear_preprocessor() -> Pipeline:
    """Construct a leakage-safe preprocessing pipeline for linear & tree models."""
    return Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])


def build_polynomial_preprocessor(degree: int = 2) -> Pipeline:
    """Construct a preprocessing pipeline with degree-2 interaction terms."""
    return Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
        ("poly", PolynomialFeatures(degree=degree, interaction_only=True, include_bias=False)),
    ])


def parse_student_feature_payload(raw_payload: Dict[str, Any]) -> pd.DataFrame:
    """Validate and format an incoming student dictionary into an inference DataFrame."""
    normalized_row: Dict[str, float] = {}

    for incoming_key, canonical_name in API_KEY_MAPPING.items():
        if incoming_key in raw_payload and canonical_name not in normalized_row:
            raw_value = raw_payload[incoming_key]
            if raw_value is not None:
                normalized_row[canonical_name] = float(raw_value)

    missing_features = [col for col in FEATURE_COLUMNS if col not in normalized_row]
    if missing_features:
        raise ValueError(
            f"Missing required student feature(s): {', '.join(missing_features)}. "
            f"Expected: {', '.join(FEATURE_COLUMNS)}"
        )

    return pd.DataFrame([[normalized_row[col] for col in FEATURE_COLUMNS]], columns=FEATURE_COLUMNS)
