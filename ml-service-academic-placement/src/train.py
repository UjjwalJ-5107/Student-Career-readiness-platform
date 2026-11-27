"""Model Training and Comparative Benchmarking Orchestrator.

Student Success Platform - ML Microservice (Sections 1 & 2: Academic & Placement)

This module executes comparative head-to-head training for:
1. Section 1 (Regression):
   - Ridge Regression (L2 Linear Regularization) vs.
   - Polynomial Ridge Regression (Degree-2 Interaction Terms)
2. Section 2 (Classification):
   - Support Vector Machine (SVC with RBF Kernel) vs.
   - Random Forest Classifier (Bagging Ensemble)
"""

import json
import logging
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Tuple

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import joblib
import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.svm import SVC

from src.evaluate import (
    evaluate_classification,
    evaluate_regression,
    format_classification_comparison,
    format_regression_comparison,
)
from src.preprocessing import (
    ACADEMIC_TARGET,
    FEATURE_COLUMNS,
    PLACEMENT_TARGET,
    build_linear_preprocessor,
    build_polynomial_preprocessor,
    generate_synthetic_student_data,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("ml_service.train")

DATA_DIR = PROJECT_ROOT / "data"
MODELS_DIR = PROJECT_ROOT / "models"
STUDENTS_CSV_PATH = DATA_DIR / "students.csv"
ACADEMIC_MODEL_PATH = MODELS_DIR / "academic_model_v1.joblib"
PLACEMENT_MODEL_PATH = MODELS_DIR / "placement_model_v1.joblib"
BENCHMARKS_JSON_PATH = MODELS_DIR / "model_benchmarks.json"


def load_or_create_dataset(force_regenerate: bool = False) -> pd.DataFrame:
    """Load existing student records or generate fresh synthetic dataset."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    if force_regenerate or not STUDENTS_CSV_PATH.exists():
        logger.info("Generating realistic synthetic dataset of 1,000 students...")
        df = generate_synthetic_student_data(number_of_students=1000, random_seed=42)
        df.to_csv(STUDENTS_CSV_PATH, index=False)
        logger.info("Saved dataset to '%s'.", STUDENTS_CSV_PATH)
    else:
        logger.info("Loading existing dataset from '%s'.", STUDENTS_CSV_PATH)
        df = pd.read_csv(STUDENTS_CSV_PATH)

    logger.info("Dataset shape: %d rows, %d columns.", df.shape[0], df.shape[1])
    return df


def split_data_leakage_free(
    df: pd.DataFrame,
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series, pd.Series, pd.Series]:
    """Partition dataset into 80% train and 20% test BEFORE fitting any scalers."""
    X = df[FEATURE_COLUMNS].copy()
    y_academic = df[ACADEMIC_TARGET].copy()
    y_placement = df[PLACEMENT_TARGET].copy()

    X_train, X_test, y_acad_train, y_acad_test, y_plac_train, y_plac_test = train_test_split(
        X, y_academic, y_placement, test_size=0.20, random_state=42, shuffle=True
    )

    logger.info("Train/Test partition complete: %d train (80%%), %d test (20%%).", len(X_train), len(X_test))
    return X_train, X_test, y_acad_train, y_acad_test, y_plac_train, y_plac_test


def benchmark_academic_regression(
    X_train: pd.DataFrame,
    X_test: pd.DataFrame,
    y_train: pd.Series,
    y_test: pd.Series,
) -> Tuple[Pipeline, str, Dict[str, Any]]:
    """Compare Ridge Regression vs. Polynomial Ridge Regression on held-out test data."""
    logger.info("=" * 70)
    logger.info("SECTION 1: ACADEMIC CGPA REGRESSION BENCHMARK")
    logger.info("=" * 70)

    alphas = np.logspace(-3, 3, 50)

    ridge_pipeline = Pipeline([
        ("preprocessor", build_linear_preprocessor()),
        ("regressor", RidgeCV(alphas=alphas, cv=5)),
    ])
    logger.info("Fitting Model 1A: Linear Ridge Regression (with 5-fold CV)...")
    ridge_pipeline.fit(X_train, y_train)
    ridge_preds = ridge_pipeline.predict(X_test)
    ridge_metrics = evaluate_regression(y_test.to_numpy(), ridge_preds, model_name="Ridge Regression")
    ridge_metrics["best_alpha"] = round(float(ridge_pipeline.named_steps["regressor"].alpha_), 4)

    poly_ridge_pipeline = Pipeline([
        ("preprocessor", build_polynomial_preprocessor(degree=2)),
        ("regressor", RidgeCV(alphas=alphas, cv=5)),
    ])
    logger.info("Fitting Model 1B: Polynomial Ridge Regression (Degree-2 Interactions)...")
    poly_ridge_pipeline.fit(X_train, y_train)
    poly_preds = poly_ridge_pipeline.predict(X_test)
    poly_metrics = evaluate_regression(y_test.to_numpy(), poly_preds, model_name="Polynomial Ridge")
    poly_metrics["best_alpha"] = round(float(poly_ridge_pipeline.named_steps["regressor"].alpha_), 4)

    comparison_table = format_regression_comparison(
        ridge_metrics, poly_metrics, name_a="Ridge (Linear)", name_b="Polynomial Ridge"
    )
    print(comparison_table)

    if poly_metrics["rmse"] <= ridge_metrics["rmse"]:
        winning_pipeline = poly_ridge_pipeline
        winning_name = "academic-ridge-poly-v1.0"
        logger.info("Decision: Polynomial Ridge selected (Lower RMSE: %.4f vs %.4f).",
                    poly_metrics["rmse"], ridge_metrics["rmse"])
    else:
        winning_pipeline = ridge_pipeline
        winning_name = "academic-ridge-v1.0"
        logger.info("Decision: Linear Ridge selected (Lower RMSE: %.4f vs %.4f).",
                    ridge_metrics["rmse"], poly_metrics["rmse"])

    comparison_results = {
        "model_a": {"name": "Linear Ridge Regression", "metrics": ridge_metrics},
        "model_b": {"name": "Polynomial Ridge Regression", "metrics": poly_metrics},
        "selected_winner": winning_name,
    }
    return winning_pipeline, winning_name, comparison_results


def benchmark_placement_classification(
    X_train: pd.DataFrame,
    X_test: pd.DataFrame,
    y_train: pd.Series,
    y_test: pd.Series,
) -> Tuple[Pipeline, str, Dict[str, Any]]:
    """Compare Support Vector Machine (SVM) vs. Random Forest Classifier."""
    logger.info("=" * 70)
    logger.info("SECTION 2: PLACEMENT READINESS CLASSIFICATION BENCHMARK")
    logger.info("=" * 70)

    base_svc = SVC(kernel="rbf", C=1.0, class_weight="balanced", random_state=42)
    svm_pipeline = Pipeline([
        ("preprocessor", build_linear_preprocessor()),
        ("classifier", CalibratedClassifierCV(base_svc, ensemble=False)),
    ])
    logger.info("Fitting Model 2A: Support Vector Machine (RBF Kernel with Calibrated Probabilities)...")
    svm_pipeline.fit(X_train, y_train)
    svm_preds = svm_pipeline.predict(X_test)
    svm_probs = svm_pipeline.predict_proba(X_test)[:, 1]
    svm_metrics = evaluate_classification(
        y_test.to_numpy(), svm_preds, svm_probs, model_name="SVM (RBF Kernel)"
    )

    rf_pipeline = Pipeline([
        ("preprocessor", build_linear_preprocessor()),
        ("classifier", RandomForestClassifier(
            n_estimators=150,
            max_depth=8,
            min_samples_split=4,
            min_samples_leaf=2,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1,
        )),
    ])
    logger.info("Fitting Model 2B: Random Forest Classifier (150 Trees)...")
    rf_pipeline.fit(X_train, y_train)
    rf_preds = rf_pipeline.predict(X_test)
    rf_probs = rf_pipeline.predict_proba(X_test)[:, 1]
    rf_metrics = evaluate_classification(
        y_test.to_numpy(), rf_preds, rf_probs, model_name="Random Forest"
    )

    rf_estimator: RandomForestClassifier = rf_pipeline.named_steps["classifier"]
    feature_importances = {
        col: round(float(imp), 4)
        for col, imp in zip(FEATURE_COLUMNS, rf_estimator.feature_importances_)
    }
    rf_metrics["feature_importances"] = dict(
        sorted(feature_importances.items(), key=lambda x: x[1], reverse=True)
    )

    comparison_table = format_classification_comparison(
        svm_metrics, rf_metrics, name_a="SVM (RBF Kernel)", name_b="Random Forest"
    )
    print(comparison_table)

    if rf_metrics["roc_auc"] >= svm_metrics["roc_auc"]:
        winning_pipeline = rf_pipeline
        winning_name = "placement-rf-v1.0"
        logger.info("Decision: Random Forest selected (Higher ROC-AUC: %.4f vs %.4f).",
                    rf_metrics["roc_auc"], svm_metrics["roc_auc"])
    else:
        winning_pipeline = svm_pipeline
        winning_name = "placement-svm-v1.0"
        logger.info("Decision: Support Vector Machine selected (Higher ROC-AUC: %.4f vs %.4f).",
                    svm_metrics["roc_auc"], rf_metrics["roc_auc"])

    comparison_results = {
        "model_a": {"name": "Support Vector Machine (RBF Kernel)", "metrics": svm_metrics},
        "model_b": {"name": "Random Forest Classifier", "metrics": rf_metrics},
        "selected_winner": winning_name,
    }
    return winning_pipeline, winning_name, comparison_results


def main() -> None:
    """Run Sections 1 & 2 benchmarking and export winning artifacts."""
    logger.info("Initializing Student Success Platform ML Training (Sections 1 & 2)...")
    start_time = datetime.now(timezone.utc)

    force_regen = "--regenerate" in sys.argv
    dataset = load_or_create_dataset(force_regenerate=force_regen)

    X_train, X_test, y_acad_train, y_acad_test, y_plac_train, y_plac_test = split_data_leakage_free(dataset)

    best_academic_pipeline, _, regression_comparison = benchmark_academic_regression(
        X_train, X_test, y_acad_train, y_acad_test
    )

    best_placement_pipeline, _, classification_comparison = benchmark_placement_classification(
        X_train, X_test, y_plac_train, y_plac_test
    )

    joblib.dump(best_academic_pipeline, ACADEMIC_MODEL_PATH)
    logger.info("Exported winning academic model pipeline to '%s'.", ACADEMIC_MODEL_PATH)

    joblib.dump(best_placement_pipeline, PLACEMENT_MODEL_PATH)
    logger.info("Exported winning placement model pipeline to '%s'.", PLACEMENT_MODEL_PATH)

    benchmark_record = {
        "timestamp": start_time.isoformat(),
        "edition": "academic-placement (Sections 1 & 2)",
        "total_records": len(dataset),
        "train_records": len(X_train),
        "test_records": len(X_test),
        "feature_columns": FEATURE_COLUMNS,
        "category_1_academic_regression": regression_comparison,
        "category_2_placement_classification": classification_comparison,
    }

    with open(BENCHMARKS_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(benchmark_record, f, indent=2)
    logger.info("Saved comparative benchmark record to '%s'.", BENCHMARKS_JSON_PATH)

    elapsed_seconds = (datetime.now(timezone.utc) - start_time).total_seconds()
    logger.info("Training completed successfully in %.2f seconds.", elapsed_seconds)


if __name__ == "__main__":
    main()
