"""Model Training and Comparative Benchmarking Orchestrator.

Student Success Platform - ML Microservice

This module executes comparative head-to-head training:
1. Category 1 (Regression):
   - Ridge Regression (L2 Linear Regularization) vs.
   - Polynomial Ridge Regression (Degree-2 Interaction Terms)
2. Category 2 (Classification):
   - Support Vector Machine (SVC with RBF Kernel) vs.
   - Random Forest Classifier (Bagging Ensemble)
3. Category 3 (Clustering):
   - Hierarchical Agglomerative Clustering (Ward Linkage Tiers) vs.
   - DBSCAN (Density-Based Clustering with Anomaly/Noise Isolation)

Winning models and comparative metrics are saved to the `models/` directory.
"""

import json
import logging
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Tuple

# Ensure project root is in sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import joblib
import numpy as np
import pandas as pd
from sklearn.cluster import AgglomerativeClustering, DBSCAN
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.svm import SVC

from src.evaluate import (
    evaluate_classification,
    evaluate_clustering,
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

# Directory paths
DATA_DIR = PROJECT_ROOT / "data"
MODELS_DIR = PROJECT_ROOT / "models"
STUDENTS_CSV_PATH = DATA_DIR / "students.csv"
ACADEMIC_MODEL_PATH = MODELS_DIR / "academic_model_v1.joblib"
PLACEMENT_MODEL_PATH = MODELS_DIR / "placement_model_v1.joblib"
CLUSTERING_MODEL_PATH = MODELS_DIR / "clustering_model_v1.joblib"
BENCHMARKS_JSON_PATH = MODELS_DIR / "model_benchmarks.json"


# =====================================================================
# Data Loading and Splitting
# =====================================================================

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
    df: pd.DataFrame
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


# =====================================================================
# Category 1: Academic Regression Benchmark
# =====================================================================

def benchmark_academic_regression(
    X_train: pd.DataFrame,
    X_test: pd.DataFrame,
    y_train: pd.Series,
    y_test: pd.Series
) -> Tuple[Pipeline, str, Dict[str, Any]]:
    """Compare Ridge Regression vs. Polynomial Ridge Regression on held-out test data."""
    logger.info("=" * 70)
    logger.info("CATEGORY 1: ACADEMIC CGPA REGRESSION BENCHMARK")
    logger.info("=" * 70)

    alphas = np.logspace(-3, 3, 50)

    # 1. Model A: Linear Ridge Regression
    ridge_pipeline = Pipeline([
        ("preprocessor", build_linear_preprocessor()),
        ("regressor", RidgeCV(alphas=alphas, cv=5)),
    ])
    logger.info("Fitting Model 1A: Linear Ridge Regression (with 5-fold CV)...")
    ridge_pipeline.fit(X_train, y_train)
    ridge_preds = ridge_pipeline.predict(X_test)
    ridge_metrics = evaluate_regression(y_test.to_numpy(), ridge_preds, model_name="Ridge Regression")
    selected_alpha_a = float(ridge_pipeline.named_steps["regressor"].alpha_)
    ridge_metrics["best_alpha"] = round(selected_alpha_a, 4)

    # 2. Model B: Polynomial Ridge Regression (Degree-2 interactions)
    poly_ridge_pipeline = Pipeline([
        ("preprocessor", build_polynomial_preprocessor(degree=2)),
        ("regressor", RidgeCV(alphas=alphas, cv=5)),
    ])
    logger.info("Fitting Model 1B: Polynomial Ridge Regression (Degree-2 Interactions)...")
    poly_ridge_pipeline.fit(X_train, y_train)
    poly_preds = poly_ridge_pipeline.predict(X_test)
    poly_metrics = evaluate_regression(y_test.to_numpy(), poly_preds, model_name="Polynomial Ridge")
    selected_alpha_b = float(poly_ridge_pipeline.named_steps["regressor"].alpha_)
    poly_metrics["best_alpha"] = round(selected_alpha_b, 4)

    # Comparison summary table
    comparison_table = format_regression_comparison(
        ridge_metrics, poly_metrics, name_a="Ridge (Linear)", name_b="Polynomial Ridge"
    )
    print(comparison_table)

    # Automated selection: Pick model with lower RMSE (and higher R2)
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


# =====================================================================
# Category 2: Placement Classification Benchmark
# =====================================================================

def benchmark_placement_classification(
    X_train: pd.DataFrame,
    X_test: pd.DataFrame,
    y_train: pd.Series,
    y_test: pd.Series
) -> Tuple[Pipeline, str, Dict[str, Any]]:
    """Compare Support Vector Machine (SVM) vs. Random Forest Classifier."""
    logger.info("=" * 70)
    logger.info("CATEGORY 2: PLACEMENT READINESS CLASSIFICATION BENCHMARK")
    logger.info("=" * 70)

    from sklearn.calibration import CalibratedClassifierCV

    # 1. Model A: Support Vector Machine (RBF Kernel with Calibrated Probability)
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

    # 2. Model B: Random Forest Classifier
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

    # Extract Gini feature importances from Random Forest
    rf_estimator: RandomForestClassifier = rf_pipeline.named_steps["classifier"]
    feature_importances = {
        col: round(float(imp), 4)
        for col, imp in zip(FEATURE_COLUMNS, rf_estimator.feature_importances_)
    }
    rf_metrics["feature_importances"] = dict(sorted(feature_importances.items(), key=lambda x: x[1], reverse=True))

    # Comparison summary table
    comparison_table = format_classification_comparison(
        svm_metrics, rf_metrics, name_a="SVM (RBF Kernel)", name_b="Random Forest"
    )
    print(comparison_table)

    # Automated selection: Pick model with higher ROC-AUC (and balanced sensitivity/specificity)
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


# =====================================================================
# Category 3: Cohort & Outlier Clustering Benchmark
# =====================================================================

def benchmark_student_clustering(X: pd.DataFrame) -> Tuple[Dict[str, Any], Dict[str, Any]]:
    """Compare Hierarchical Agglomerative Clustering vs. DBSCAN Density Clustering."""
    logger.info("=" * 70)
    logger.info("CATEGORY 3: STUDENT COHORT & OUTLIER CLUSTERING BENCHMARK")
    logger.info("=" * 70)

    # Preprocess features uniformly
    preprocessor = build_linear_preprocessor()
    X_scaled = preprocessor.fit_transform(X)

    # 1. Model A: Hierarchical Agglomerative Clustering (4 Tiers, Ward Linkage)
    hierarchical = AgglomerativeClustering(n_clusters=4, linkage="ward")
    hier_labels = hierarchical.fit_predict(X_scaled)
    hier_metrics = evaluate_clustering(X_scaled, hier_labels, model_name="Hierarchical Agglomerative")

    # Map Hierarchical cluster IDs to pedagogical tier names based on mean CGPA
    tier_mapping = {}
    tier_centroids = {}
    for cluster_id in range(4):
        mask = (hier_labels == cluster_id)
        cluster_mean_cgpa = float(np.mean(X["previous_cgpa"].iloc[mask]))
        centroid_vector = np.mean(X_scaled[mask], axis=0)
        tier_centroids[cluster_id] = centroid_vector.tolist()
        tier_mapping[cluster_id] = {
            "cluster_id": cluster_id,
            "mean_cgpa": round(cluster_mean_cgpa, 2),
            "size": int(np.sum(mask)),
        }

    # Rank clusters from Tier 1 (highest CGPA) to Tier 4 (lowest CGPA)
    sorted_clusters = sorted(tier_mapping.items(), key=lambda x: x[1]["mean_cgpa"], reverse=True)
    tier_names = [
        "Tier 1: High-Performance Leaders",
        "Tier 2: Solid Academic Core",
        "Tier 3: Practical-Heavy / Theory Deficit",
        "Tier 4: Priority Advising Intervention",
    ]
    for idx, (c_id, info) in enumerate(sorted_clusters):
        tier_mapping[c_id]["tier_name"] = tier_names[idx]

    # 2. Model B: DBSCAN Density Clustering (eps=1.35, min_samples=6)
    dbscan = DBSCAN(eps=1.35, min_samples=6)
    dbscan_labels = dbscan.fit_predict(X_scaled)
    dbscan_metrics = evaluate_clustering(X_scaled, dbscan_labels, model_name="DBSCAN (Density-Based)")

    # Extract DBSCAN core point density centers
    dbscan_centroids = {}
    core_indices = set(dbscan.core_sample_indices_) if hasattr(dbscan, "core_sample_indices_") else set()
    for cluster_id in set(dbscan_labels) - {-1}:
        cluster_core_indices = [
            idx for idx, label in enumerate(dbscan_labels)
            if label == cluster_id and idx in core_indices
        ]
        if cluster_core_indices:
            dbscan_centroids[int(cluster_id)] = np.mean(X_scaled[cluster_core_indices], axis=0).tolist()
        else:
            cluster_mask = (dbscan_labels == cluster_id)
            dbscan_centroids[int(cluster_id)] = np.mean(X_scaled[cluster_mask], axis=0).tolist()

    # Package dual clustering artifact for deployment
    clustering_artifact = {
        "preprocessor": preprocessor,
        "hierarchical_centroids": tier_centroids,
        "hierarchical_tier_mapping": tier_mapping,
        "dbscan_eps": 1.35,
        "dbscan_min_samples": 6,
        "dbscan_centroids": dbscan_centroids,
        "num_outliers_detected": dbscan_metrics["num_outliers"],
        "outlier_percentage": dbscan_metrics["outlier_percentage"],
    }

    comparison_results = {
        "model_a": {"name": "Hierarchical Agglomerative Clustering", "metrics": hier_metrics, "tiers": tier_mapping},
        "model_b": {"name": "DBSCAN Density Clustering", "metrics": dbscan_metrics},
    }
    return clustering_artifact, comparison_results


# =====================================================================
# Main Execution Pipeline
# =====================================================================

def main() -> None:
    """Run full benchmarking across all 3 categories, log comparisons, and export winning artifacts."""
    logger.info("Initializing Student Success Platform Comparative ML Training...")
    start_time = datetime.now(timezone.utc)

    # 1. Data Preparation
    force_regen = "--regenerate" in sys.argv
    dataset = load_or_create_dataset(force_regenerate=force_regen)

    # 2. Leakage-Free Train/Test Partition (80/20)
    X_train, X_test, y_acad_train, y_acad_test, y_plac_train, y_plac_test = split_data_leakage_free(dataset)

    # 3. Category 1: Academic Regression Benchmark (Ridge vs. Polynomial Ridge)
    best_academic_pipeline, academic_version, regression_comparison = benchmark_academic_regression(
        X_train, X_test, y_acad_train, y_acad_test
    )

    # 4. Category 2: Placement Classification Benchmark (SVM vs. Random Forest)
    best_placement_pipeline, placement_version, classification_comparison = benchmark_placement_classification(
        X_train, X_test, y_plac_train, y_plac_test
    )

    # 5. Category 3: Cohort & Outlier Clustering Benchmark (Hierarchical vs. DBSCAN)
    clustering_artifact, clustering_comparison = benchmark_student_clustering(dataset[FEATURE_COLUMNS])

    # 6. Model Serialization
    joblib.dump(best_academic_pipeline, ACADEMIC_MODEL_PATH)
    logger.info("Exported winning academic model pipeline to '%s'.", ACADEMIC_MODEL_PATH)

    joblib.dump(best_placement_pipeline, PLACEMENT_MODEL_PATH)
    logger.info("Exported winning placement model pipeline to '%s'.", PLACEMENT_MODEL_PATH)

    joblib.dump(clustering_artifact, CLUSTERING_MODEL_PATH)
    logger.info("Exported clustering artifact to '%s'.", CLUSTERING_MODEL_PATH)

    # 7. Model Benchmarks JSON
    benchmark_record = {
        "timestamp": start_time.isoformat(),
        "total_records": len(dataset),
        "train_records": len(X_train),
        "test_records": len(X_test),
        "feature_columns": FEATURE_COLUMNS,
        "category_1_academic_regression": regression_comparison,
        "category_2_placement_classification": classification_comparison,
        "category_3_cohort_clustering": clustering_comparison,
    }

    with open(BENCHMARKS_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(benchmark_record, f, indent=2)
    logger.info("Saved complete comparative benchmark record to '%s'.", BENCHMARKS_JSON_PATH)

    elapsed_seconds = (datetime.now(timezone.utc) - start_time).total_seconds()
    logger.info("Training and comparative evaluation successfully completed in %.2f seconds.", elapsed_seconds)


if __name__ == "__main__":
    main()
