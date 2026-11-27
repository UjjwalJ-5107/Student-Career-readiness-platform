"""Model Training and Comparative Benchmarking Orchestrator.

Student Success Platform - ML Microservice (Sections 2 & 3: Placement & Cohort)

This module executes comparative head-to-head training for:
1. Section 2 (Classification):
   - Support Vector Machine (SVC with RBF Kernel) vs.
   - Random Forest Classifier (Bagging Ensemble)
2. Section 3 (Clustering):
   - Hierarchical Agglomerative Clustering (Ward Linkage Tiers) vs.
   - DBSCAN (Density-Based Clustering with Anomaly/Noise Isolation)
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
from sklearn.cluster import AgglomerativeClustering, DBSCAN
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.svm import SVC

from src.evaluate import (
    evaluate_classification,
    evaluate_clustering,
    format_classification_comparison,
)
from src.preprocessing import (
    FEATURE_COLUMNS,
    PLACEMENT_TARGET,
    build_linear_preprocessor,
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
PLACEMENT_MODEL_PATH = MODELS_DIR / "placement_model_v1.joblib"
CLUSTERING_MODEL_PATH = MODELS_DIR / "clustering_model_v1.joblib"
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
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series]:
    """Partition dataset into 80% train and 20% test BEFORE fitting any scalers."""
    X = df[FEATURE_COLUMNS].copy()
    y_placement = df[PLACEMENT_TARGET].copy()

    X_train, X_test, y_plac_train, y_plac_test = train_test_split(
        X, y_placement, test_size=0.20, random_state=42, shuffle=True
    )

    logger.info("Train/Test partition complete: %d train (80%%), %d test (20%%).", len(X_train), len(X_test))
    return X_train, X_test, y_plac_train, y_plac_test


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


def benchmark_student_clustering(X: pd.DataFrame) -> Tuple[Dict[str, Any], Dict[str, Any]]:
    """Compare Hierarchical Agglomerative Clustering vs. DBSCAN Density Clustering."""
    logger.info("=" * 70)
    logger.info("SECTION 3: STUDENT COHORT & OUTLIER CLUSTERING BENCHMARK")
    logger.info("=" * 70)

    preprocessor = build_linear_preprocessor()
    X_scaled = preprocessor.fit_transform(X)

    hierarchical = AgglomerativeClustering(n_clusters=4, linkage="ward")
    hier_labels = hierarchical.fit_predict(X_scaled)
    hier_metrics = evaluate_clustering(X_scaled, hier_labels, model_name="Hierarchical Agglomerative")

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

    sorted_clusters = sorted(tier_mapping.items(), key=lambda x: x[1]["mean_cgpa"], reverse=True)
    tier_names = [
        "Tier 1: High-Performance Leaders",
        "Tier 2: Solid Academic Core",
        "Tier 3: Practical-Heavy / Theory Deficit",
        "Tier 4: Priority Advising Intervention",
    ]
    for idx, (c_id, _) in enumerate(sorted_clusters):
        tier_mapping[c_id]["tier_name"] = tier_names[idx]

    dbscan = DBSCAN(eps=1.35, min_samples=6)
    dbscan_labels = dbscan.fit_predict(X_scaled)
    dbscan_metrics = evaluate_clustering(X_scaled, dbscan_labels, model_name="DBSCAN (Density-Based)")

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


def main() -> None:
    """Run Sections 2 & 3 benchmarking and export winning artifacts."""
    logger.info("Initializing Student Success Platform ML Training (Sections 2 & 3)...")
    start_time = datetime.now(timezone.utc)

    force_regen = "--regenerate" in sys.argv
    dataset = load_or_create_dataset(force_regenerate=force_regen)

    X_train, X_test, y_plac_train, y_plac_test = split_data_leakage_free(dataset)

    best_placement_pipeline, _, classification_comparison = benchmark_placement_classification(
        X_train, X_test, y_plac_train, y_plac_test
    )

    clustering_artifact, clustering_comparison = benchmark_student_clustering(dataset[FEATURE_COLUMNS])

    joblib.dump(best_placement_pipeline, PLACEMENT_MODEL_PATH)
    logger.info("Exported winning placement model pipeline to '%s'.", PLACEMENT_MODEL_PATH)

    joblib.dump(clustering_artifact, CLUSTERING_MODEL_PATH)
    logger.info("Exported clustering artifact to '%s'.", CLUSTERING_MODEL_PATH)

    benchmark_record = {
        "timestamp": start_time.isoformat(),
        "edition": "placement-cohort (Sections 2 & 3)",
        "total_records": len(dataset),
        "train_records": len(X_train),
        "test_records": len(X_test),
        "feature_columns": FEATURE_COLUMNS,
        "category_2_placement_classification": classification_comparison,
        "category_3_cohort_clustering": clustering_comparison,
    }

    with open(BENCHMARKS_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(benchmark_record, f, indent=2)
    logger.info("Saved comparative benchmark record to '%s'.", BENCHMARKS_JSON_PATH)

    elapsed_seconds = (datetime.now(timezone.utc) - start_time).total_seconds()
    logger.info("Training completed successfully in %.2f seconds.", elapsed_seconds)


if __name__ == "__main__":
    main()
