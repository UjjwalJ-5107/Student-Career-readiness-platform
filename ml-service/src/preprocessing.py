"""Data Preprocessing, Synthetic Generation, and Pipeline Definitions.

Student Success Platform - ML Microservice
"""

import logging
from typing import Dict, Any, List
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

logger = logging.getLogger(__name__)

# Feature column definitions expected by all models
FEATURE_COLUMNS: List[str] = [
    "previous_cgpa",
    "attendance_pct",
    "internal_avg",
    "dsa_score",
    "dbms_score",
    "projects_count",
    "internship_months",
]

# Target variable column names
ACADEMIC_TARGET: str = "next_cgpa"
PLACEMENT_TARGET: str = "placement_cleared"

# Mapping from Java / API camelCase to internal snake_case feature names
API_FIELD_TO_FEATURE: Dict[str, str] = {
    "previousCgpa": "previous_cgpa",
    "attendancePct": "attendance_pct",
    "internalAvg": "internal_avg",
    "dsaScore": "dsa_score",
    "dbmsScore": "dbms_score",
    "projectsCount": "projects_count",
    "internshipMonths": "internship_months",
    # Snake_case self-mappings for direct compatibility
    "previous_cgpa": "previous_cgpa",
    "attendance_pct": "attendance_pct",
    "internal_avg": "internal_avg",
    "dsa_score": "dsa_score",
    "dbms_score": "dbms_score",
    "projects_count": "projects_count",
    "internship_months": "internship_months",
}


def generate_synthetic_student_data(n_samples: int = 1000, random_state: int = 42) -> pd.DataFrame:
    """Generate realistic synthetic student dataset of n_samples.

    Generates correlated academic & skill metrics with domain-accurate noise:
      - previous_cgpa: [4.0, 10.0]
      - attendance_pct: [45.0, 100.0]
      - internal_avg: [35.0, 100.0]
      - dsa_score: [20.0, 100.0]
      - dbms_score: [25.0, 100.0]
      - projects_count: [0, 8]
      - internship_months: [0, 12]
      - next_cgpa: [0.0, 10.0] continuous target
      - placement_cleared: binary {0, 1} classification target
    """
    rng = np.random.default_rng(random_state)

    # 1. Base academic performance: Previous CGPA (mean 7.3, std 1.15)
    previous_cgpa = np.clip(rng.normal(loc=7.3, scale=1.15, size=n_samples), 4.2, 9.9)

    # 2. Attendance percentage (mean 78%, correlated with CGPA)
    attendance_noise = rng.normal(loc=0.0, scale=8.0, size=n_samples)
    attendance_pct = np.clip(50.0 + (previous_cgpa - 4.0) * 5.8 + attendance_noise, 45.0, 100.0)

    # 3. Internal examination average (correlated with CGPA & attendance)
    internal_noise = rng.normal(loc=0.0, scale=6.5, size=n_samples)
    internal_avg = np.clip(35.0 + (previous_cgpa - 4.0) * 7.5 + (attendance_pct - 50.0) * 0.25 + internal_noise, 35.0, 100.0)

    # 4. Diagnostic test scores (DSA & DBMS assessment marks)
    dsa_skill_base = (previous_cgpa - 4.0) * 6.5 + rng.normal(loc=0.0, scale=14.0, size=n_samples)
    dsa_score = np.clip(30.0 + dsa_skill_base, 20.0, 100.0)

    dbms_skill_base = (previous_cgpa - 4.0) * 6.0 + rng.normal(loc=0.0, scale=13.0, size=n_samples)
    dbms_score = np.clip(32.0 + dbms_skill_base, 25.0, 100.0)

    # 5. Practical projects count (Poisson distributed with higher propensity for proactive students)
    project_lambda = np.clip(1.2 + (previous_cgpa - 5.0) * 0.4 + (dsa_score - 40.0) * 0.02, 0.5, 5.0)
    projects_count = np.clip(rng.poisson(lam=project_lambda), 0, 8)

    # 6. Internship duration in months
    internship_prob = 1.0 / (1.0 + np.exp(-(
        -3.5 + 0.3 * previous_cgpa + 0.02 * dsa_score + 0.3 * projects_count
    )))
    has_internship = rng.random(n_samples) < internship_prob
    internship_months = np.zeros(n_samples, dtype=int)
    possible_durations = np.array([1, 2, 3, 6, 9, 12])
    duration_probs = np.array([0.15, 0.35, 0.30, 0.15, 0.03, 0.02])
    internship_months[has_internship] = rng.choice(possible_durations, size=int(np.sum(has_internship)), p=duration_probs)

    # 7. Target: Next-semester CGPA (Continuous 0.0 - 10.0)
    # Real-world calibrated academic dynamics:
    # - Strong anchor on previous academic baseline (previous_cgpa)
    # - Non-linear penalty for attendance shortage (< 75%)
    # - Internal examination contribution
    # - Technical competency synergy (DSA + DBMS)
    # - Controlled stochastic variance
    attendance_penalty = np.maximum(0.0, 75.0 - attendance_pct)
    attendance_bonus = np.maximum(0.0, attendance_pct - 75.0)
    attendance_effect = -0.55 * np.power(attendance_penalty / 20.0, 1.4) + 0.008 * attendance_bonus

    tech_synergy = np.where(
        (dsa_score >= 70.0) & (dbms_score >= 70.0),
        0.25,
        -0.15 * (np.maximum(0.0, 70.0 - np.minimum(dsa_score, dbms_score)) / 30.0)
    )

    cgpa_base = (
        0.68 * previous_cgpa
        + 0.022 * internal_avg
        + 0.65
        + attendance_effect
        + tech_synergy
    )
    noise = rng.normal(loc=0.0, scale=0.18, size=n_samples)
    next_cgpa = np.clip(cgpa_base + noise, 0.0, 10.0)

    # 8. Target: Placement Cleared (Binary 0 / 1)
    # Modeled via logistic readiness latent score
    z_placement = (
        -4.8
        + 0.40 * previous_cgpa
        + 0.024 * dsa_score
        + 0.018 * dbms_score
        + 0.32 * projects_count
        + 0.22 * internship_months
        + 0.010 * (attendance_pct - 60.0)
    )
    placement_prob = 1.0 / (1.0 + np.exp(-z_placement))
    placement_cleared = (rng.random(n_samples) < placement_prob).astype(int)

    df = pd.DataFrame({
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

    logger.info("Generated %d synthetic student records with %d features.", len(df), len(FEATURE_COLUMNS))
    return df


def create_preprocessor() -> Pipeline:
    """Build preprocessing pipeline.

    Encapsulates StandardScaler to ensure transformation parameters are fit
    strictly on training splits, eliminating data leakage.
    """
    return Pipeline([
        ("scaler", StandardScaler()),
    ])


def format_input_features(raw_input: Dict[str, Any]) -> pd.DataFrame:
    """Convert and validate incoming raw dictionary (camelCase or snake_case)

    into a single-row pandas DataFrame strictly matching FEATURE_COLUMNS order.
    """
    row: Dict[str, Any] = {}
    for api_key, feature_name in API_FIELD_TO_FEATURE.items():
        if api_key in raw_input and feature_name not in row:
            row[feature_name] = raw_input[api_key]

    # Verify all expected features are present
    missing = [col for col in FEATURE_COLUMNS if col not in row or row[col] is None]
    if missing:
        raise ValueError(f"Missing required feature(s): {', '.join(missing)}")

    # Construct single-row DataFrame strictly typed and ordered
    df = pd.DataFrame([[float(row[col]) for col in FEATURE_COLUMNS]], columns=FEATURE_COLUMNS)
    return df
