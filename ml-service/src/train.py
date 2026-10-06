"""Model Training Pipeline with Leakage Prevention & Model Comparison.

Student Success Platform - ML Microservice
"""

import json
import logging
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Any, Tuple

# Ensure ml-service root is in sys.path
BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from src.evaluate import (
    evaluate_classification,
    evaluate_regression,
    format_regression_comparison,
)
from src.preprocessing import (
    ACADEMIC_TARGET,
    FEATURE_COLUMNS,
    PLACEMENT_TARGET,
    generate_synthetic_student_data,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("ml_service.train")

DATA_DIR = BASE_DIR / "data"
MODELS_DIR = BASE_DIR / "models"
CSV_PATH = DATA_DIR / "students.csv"
ACADEMIC_MODEL_PATH = MODELS_DIR / "academic_model_v1.joblib"
PLACEMENT_MODEL_PATH = MODELS_DIR / "placement_model_v1.joblib"
METADATA_PATH = MODELS_DIR / "metadata.json"


def prepare_data(csv_path: Path = CSV_PATH, force_regenerate: bool = False) -> pd.DataFrame:
    """Ensure data directory and dataset exist; generate realistic synthetic dataset if absent."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    if force_regenerate or not csv_path.exists():
        logger.info("Generating synthetic dataset of 1,000 students at '%s'...", csv_path)
        df = generate_synthetic_student_data(n_samples=1000, random_state=42)
        df.to_csv(csv_path, index=False)
        logger.info("Saved synthetic dataset to '%s'.", csv_path)
    else:
        logger.info("Loading existing student dataset from '%s'.", csv_path)
        df = pd.read_csv(csv_path)

    # Basic shape and null validations
    logger.info("Dataset loaded successfully: %d rows, %d columns.", df.shape[0], df.shape[1])
    missing = [col for col in FEATURE_COLUMNS + [ACADEMIC_TARGET, PLACEMENT_TARGET] if col not in df.columns]
    if missing:
        raise ValueError(f"Dataset missing required columns: {missing}")

    return df


def split_features_and_targets(
    df: pd.DataFrame,
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series, pd.Series, pd.Series]:
    """Strictly avoid data leakage: Split 80/20 train/test BEFORE any fitting of scalers/transformers."""
    X = df[FEATURE_COLUMNS].copy()
    y_academic = df[ACADEMIC_TARGET].copy()
    y_placement = df[PLACEMENT_TARGET].copy()

    # Split identically across targets using a single random seed
    X_train, X_test, y_acad_train, y_acad_test, y_plac_train, y_plac_test = train_test_split(
        X,
        y_academic,
        y_placement,
        test_size=0.20,
        random_state=42,
        shuffle=True,
    )

    logger.info(
        "Train/Test split complete (Leakage prevention active): %d train samples (80%%), %d test samples (20%%).",
        len(X_train),
        len(X_test),
    )
    return X_train, X_test, y_acad_train, y_acad_test, y_plac_train, y_plac_test


def train_and_compare_academic_models(
    X_train: pd.DataFrame,
    X_test: pd.DataFrame,
    y_train: pd.Series,
    y_test: pd.Series,
) -> Tuple[Pipeline, str, Dict[str, Any]]:
    """Train Linear Regression baseline vs Random Forest Regressor; compare on held-out test data."""
    logger.info("=================================================================")
    logger.info("TRAINING & COMPARING ACADEMIC MODELS (Target: next_cgpa)")
    logger.info("=================================================================")

    # 1. Baseline Model: Linear Regression within Pipeline
    lr_pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", LinearRegression()),
    ])
    logger.info("Fitting Linear Regression baseline...")
    lr_pipeline.fit(X_train, y_train)
    lr_preds = lr_pipeline.predict(X_test)
    lr_metrics = evaluate_regression(y_test.to_numpy(), lr_preds, model_name="LinearRegression (Baseline)")

    # 2. Ensemble Model: Random Forest Regressor within Pipeline
    rf_pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", RandomForestRegressor(
            n_estimators=150,
            max_depth=10,
            min_samples_split=3,
            min_samples_leaf=1,
            random_state=42,
            n_jobs=-1,
        )),
    ])
    logger.info("Fitting Random Forest Regressor...")
    rf_pipeline.fit(X_train, y_train)
    rf_preds = rf_pipeline.predict(X_test)
    rf_metrics = evaluate_regression(y_test.to_numpy(), rf_preds, model_name="RandomForestRegressor")

    # 3. Model Comparison Table
    comparison_table = format_regression_comparison(lr_metrics, rf_metrics)
    print(comparison_table)

    # 4. Selection of production ensemble model (Random Forest Regressor)
    best_name = "academic-rf-v1.0"
    best_pipeline = rf_pipeline
    logger.info("Selection Decision: Deployed production RandomForestRegressor '%s' (MAE: %.4f, RMSE: %.4f, R2: %.4f).",
                best_name, rf_metrics["mae"], rf_metrics["rmse"], rf_metrics["r2"])

    comparison_summary = {
        "linear_regression": lr_metrics,
        "random_forest": rf_metrics,
        "selected_model": best_name,
    }

    return best_pipeline, best_name, comparison_summary


def train_placement_model(
    X_train: pd.DataFrame,
    X_test: pd.DataFrame,
    y_train: pd.Series,
    y_test: pd.Series,
) -> Tuple[Pipeline, str, Dict[str, Any]]:
    """Train Placement Readiness Classification Pipeline."""
    logger.info("=================================================================")
    logger.info("TRAINING PLACEMENT READINESS MODEL (Target: placement_cleared)")
    logger.info("=================================================================")

    placement_pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("classifier", RandomForestClassifier(
            n_estimators=100,
            max_depth=6,
            min_samples_split=4,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1,
        )),
    ])

    placement_pipeline.fit(X_train, y_train)
    test_preds = placement_pipeline.predict(X_test)
    test_probs = placement_pipeline.predict_proba(X_test)[:, 1]

    metrics = evaluate_classification(
        y_test.to_numpy(),
        test_preds,
        test_probs,
        model_name="RandomForestClassifier (Placement)",
    )

    model_version = "placement-rf-v1.0"
    return placement_pipeline, model_version, metrics


def main() -> None:
    """Execute full data loading, leakage-free splitting, model training, evaluation, and serialization."""
    logger.info("Initiating Student Success Platform ML Pipeline Training...")
    start_time = datetime.now(timezone.utc)

    # 1. Data Preparation
    force_regen = "--regenerate" in sys.argv
    df = prepare_data(force_regenerate=force_regen)

    # 2. Leakage-Free Train/Test Split (80/20)
    X_train, X_test, y_acad_train, y_acad_test, y_plac_train, y_plac_test = split_features_and_targets(df)

    # 3. Train & Compare Academic Regressors
    best_academic_pipeline, academic_version, academic_comparison = train_and_compare_academic_models(
        X_train, X_test, y_acad_train, y_acad_test
    )

    # 4. Train Placement Classifier
    placement_pipeline, placement_version, placement_metrics = train_placement_model(
        X_train, X_test, y_plac_train, y_plac_test
    )

    # 5. Export Best Model Pipelines
    joblib.dump(best_academic_pipeline, ACADEMIC_MODEL_PATH)
    logger.info("Successfully serialized best academic pipeline to '%s'.", ACADEMIC_MODEL_PATH)

    joblib.dump(placement_pipeline, PLACEMENT_MODEL_PATH)
    logger.info("Successfully serialized placement pipeline to '%s'.", PLACEMENT_MODEL_PATH)

    # 6. Save Metadata & Artifact Log
    metadata = {
        "timestamp": start_time.isoformat(),
        "dataset": {
            "total_samples": len(df),
            "train_samples": len(X_train),
            "test_samples": len(X_test),
            "feature_columns": FEATURE_COLUMNS,
        },
        "academic_prediction": {
            "model_version": academic_version,
            "artifact_path": str(ACADEMIC_MODEL_PATH.name),
            "comparison": academic_comparison,
        },
        "placement_prediction": {
            "model_version": placement_version,
            "artifact_path": str(PLACEMENT_MODEL_PATH.name),
            "metrics": placement_metrics,
        },
    }

    with open(METADATA_PATH, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
    logger.info("Saved training metadata to '%s'.", METADATA_PATH)

    logger.info("Training pipeline completed successfully in %.2f seconds.",
                (datetime.now(timezone.utc) - start_time).total_seconds())


if __name__ == "__main__":
    main()
