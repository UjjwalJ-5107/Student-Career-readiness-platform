"""Data Preprocessing, Synthetic Student Generation, and Pipeline Construction.

Student Success Platform - ML Microservice

This module handles:
1. Schema definitions for student academic and skill indicators.
2. Generating realistic synthetic student cohorts (1,000 samples) with domain-specific
   non-linear relationships and statistical properties.
3. Preprocessing pipelines incorporating median imputation, standardization,
   and polynomial interaction feature expansion.
4. Input validation and camelCase (Java Spring Boot DTO) to snake_case mapping.
"""

import logging
from typing import Any, Dict, List, Tuple
import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

logger = logging.getLogger("ml_service.preprocessing")

# =====================================================================
# Canonical Feature & Target Definitions
# =====================================================================

FEATURE_COLUMNS: List[str] = [
    "previous_cgpa",       # Float: Prior cumulative GPA (scale: 0.00 - 10.00)
    "attendance_pct",      # Float: Class attendance percentage (scale: 0.0 - 100.0)
    "internal_avg",        # Float: Midterm / internal examination average (scale: 0.0 - 100.0)
    "dsa_score",           # Float: Data Structures & Algorithms diagnostic score (scale: 0.0 - 100.0)
    "dbms_score",          # Float: Database Management Systems diagnostic score (scale: 0.0 - 100.0)
    "projects_count",      # Integer: Completed technical and capstone projects
    "internship_months",   # Integer: Industry internship experience in months
]

ACADEMIC_TARGET: str = "next_cgpa"            # Continuous target: 0.00 - 10.00
PLACEMENT_TARGET: str = "placement_cleared"   # Binary target: 0 (Not Placed) or 1 (Placed)

# Mapping supporting both Java Spring Boot camelCase DTOs and Python snake_case
API_KEY_MAPPING: Dict[str, str] = {
    # Java Spring Boot DTO fields (PredictionRequestDto)
    "previousCgpa": "previous_cgpa",
    "attendancePct": "attendance_pct",
    "internalAvg": "internal_avg",
    "dsaScore": "dsa_score",
    "dbmsScore": "dbms_score",
    "projectsCount": "projects_count",
    "internshipMonths": "internship_months",
    # Direct snake_case aliases
    "previous_cgpa": "previous_cgpa",
    "attendance_pct": "attendance_pct",
    "internal_avg": "internal_avg",
    "dsa_score": "dsa_score",
    "dbms_score": "dbms_score",
    "projects_count": "projects_count",
    "internship_months": "internship_months",
}


# =====================================================================
# Synthetic Dataset Generation
# =====================================================================

def generate_synthetic_student_data(
    number_of_students: int = 1000,
    random_seed: int = 42
) -> pd.DataFrame:
    """Generate a realistic synthetic student cohort for training and benchmarking.

    Models domain-accurate student dynamics:
    - Previous CGPA follows a normal distribution centered at 7.30 (std: 1.15).
    - Attendance and internal test scores correlate naturally with CGPA.
    - Attendance below 75% incurs non-linear academic penalties (attendance shortage policy).
    - Next CGPA anchors heavily on previous CGPA with compounding effort adjustments.
    - Placement clearance follows a logistic readiness boundary where strong coding
      assessments (DSA/DBMS) and hands-on projects heavily increase clearance probability.

    Args:
        number_of_students: Number of student records to generate (default: 1,000).
        random_seed: Pseudorandom generator seed for exact reproducibility.

    Returns:
        pd.DataFrame: Complete dataset containing all features and both targets.
    """
    random_generator = np.random.default_rng(random_seed)

    # 1. Base academic performance: Previous CGPA (clipped to realistic university range)
    raw_cgpa = random_generator.normal(loc=7.30, scale=1.15, size=number_of_students)
    previous_cgpa = np.clip(raw_cgpa, 4.20, 9.90)

    # 2. Semester attendance percentage (correlated with academic diligence)
    attendance_noise = random_generator.normal(loc=0.0, scale=7.5, size=number_of_students)
    attendance_pct = np.clip(52.0 + (previous_cgpa - 4.0) * 5.6 + attendance_noise, 45.0, 100.0)

    # 3. Internal examination average (correlated with CGPA and attendance)
    internal_noise = random_generator.normal(loc=0.0, scale=6.0, size=number_of_students)
    internal_avg = np.clip(
        36.0 + (previous_cgpa - 4.0) * 7.2 + (attendance_pct - 50.0) * 0.22 + internal_noise,
        35.0,
        100.0
    )

    # 4. Technical diagnostic assessment scores (DSA and DBMS)
    dsa_noise = random_generator.normal(loc=0.0, scale=13.0, size=number_of_students)
    dsa_score = np.clip(32.0 + (previous_cgpa - 4.0) * 6.6 + dsa_noise, 20.0, 100.0)

    dbms_noise = random_generator.normal(loc=0.0, scale=12.0, size=number_of_students)
    dbms_score = np.clip(34.0 + (previous_cgpa - 4.0) * 6.2 + dbms_noise, 25.0, 100.0)

    # 5. Completed software/engineering projects (Poisson distributed)
    project_propensity = np.clip(1.3 + (previous_cgpa - 5.0) * 0.35 + (dsa_score - 40.0) * 0.02, 0.5, 5.0)
    projects_count = np.clip(random_generator.poisson(lam=project_propensity), 0, 8)

    # 6. Internship duration in months
    internship_logits = -3.8 + 0.32 * previous_cgpa + 0.022 * dsa_score + 0.30 * projects_count
    internship_probability = 1.0 / (1.0 + np.exp(-internship_logits))
    has_internship = random_generator.random(number_of_students) < internship_probability
    internship_months = np.zeros(number_of_students, dtype=int)
    duration_options = np.array([1, 2, 3, 6, 9, 12])
    duration_weights = np.array([0.15, 0.35, 0.30, 0.15, 0.03, 0.02])
    internship_months[has_internship] = random_generator.choice(
        duration_options, size=int(np.sum(has_internship)), p=duration_weights
    )

    # 7. Target 1: Next-Semester CGPA (Continuous 0.00 - 10.00)
    # Reflects academic continuity, attendance threshold penalties (<75%), and technical synergy
    attendance_deficit = np.maximum(0.0, 75.0 - attendance_pct)
    attendance_surplus = np.maximum(0.0, attendance_pct - 75.0)
    attendance_penalty = -0.55 * np.power(attendance_deficit / 20.0, 1.4) + 0.008 * attendance_surplus

    technical_synergy = np.where(
        (dsa_score >= 70.0) & (dbms_score >= 70.0),
        0.25,
        -0.15 * (np.maximum(0.0, 70.0 - np.minimum(dsa_score, dbms_score)) / 30.0)
    )

    expected_cgpa = (
        0.68 * previous_cgpa
        + 0.022 * internal_avg
        + 0.65
        + attendance_penalty
        + technical_synergy
    )
    cgpa_noise = random_generator.normal(loc=0.0, scale=0.18, size=number_of_students)
    next_cgpa = np.clip(expected_cgpa + cgpa_noise, 0.0, 10.0)

    # 8. Target 2: Placement Clearance (Binary 0 or 1)
    # Modeled via a latent logistic readiness score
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
    placement_cleared = (random_generator.random(number_of_students) < clearance_probability).astype(int)

    # Construct clean, human-readable DataFrame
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


# =====================================================================
# Preprocessing Pipeline Builders
# =====================================================================

def build_linear_preprocessor() -> Pipeline:
    """Construct a leakage-safe preprocessing pipeline for linear models.

    Steps:
    1. SimpleImputer: Median strategy for missing values.
    2. StandardScaler: Z-score normalization (mean=0, variance=1).
    """
    return Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])


def build_polynomial_preprocessor(degree: int = 2) -> Pipeline:
    """Construct a preprocessing pipeline with degree-2 interaction terms.

    Steps:
    1. SimpleImputer: Median strategy for missing values.
    2. StandardScaler: Normalizes raw features before polynomial combination.
    3. PolynomialFeatures: Generates interaction terms (e.g., x1 * x2) without bias column.
    """
    return Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
        ("poly", PolynomialFeatures(degree=degree, interaction_only=True, include_bias=False)),
    ])


# =====================================================================
# API Feature Normalizer
# =====================================================================

def parse_student_feature_payload(raw_payload: Dict[str, Any]) -> pd.DataFrame:
    """Validate and format an incoming student dictionary into an inference DataFrame.

    Handles both Spring Boot camelCase keys and internal snake_case keys.

    Args:
        raw_payload: Dictionary containing student indicators.

    Returns:
        pd.DataFrame: Single-row DataFrame matching FEATURE_COLUMNS order.

    Raises:
        ValueError: If any required feature is missing from the payload.
    """
    normalized_row: Dict[str, float] = {}

    for incoming_key, canonical_name in API_KEY_MAPPING.items():
        if incoming_key in raw_payload and canonical_name not in normalized_row:
            raw_value = raw_payload[incoming_key]
            if raw_value is not None:
                normalized_row[canonical_name] = float(raw_value)

    # Check for missing required features
    missing_features = [col for col in FEATURE_COLUMNS if col not in normalized_row]
    if missing_features:
        raise ValueError(
            f"Missing required student feature(s): {', '.join(missing_features)}. "
            f"Expected: {', '.join(FEATURE_COLUMNS)}"
        )

    # Return single-row DataFrame ordered strictly as during training
    return pd.DataFrame([[normalized_row[col] for col in FEATURE_COLUMNS]], columns=FEATURE_COLUMNS)
