"""Evaluation Metrics and Comparison Formatters.

Student Success Platform - ML Microservice

This module computes standard, syllabus-aligned evaluation metrics:
1. Regression Metrics:
   - MAE: Mean Absolute Error (average deviation in CGPA units)
   - RMSE: Root Mean Squared Error (penalizes larger errors)
   - R2: Coefficient of Determination (percentage of variance explained)
   - Pearson r: Correlation coefficient between ground-truth and predictions
2. Classification Metrics:
   - Sensitivity (Recall): True Positive Rate (catching placement-ready students)
   - Specificity: True Negative Rate (correctly isolating at-risk students)
   - Precision: Positive Predictive Value
   - F1-Score: Harmonic mean of Precision and Sensitivity
   - ROC-AUC: Area under the Receiver Operating Characteristic curve
3. Clustering Metrics:
   - Silhouette Score: Cluster cohesion versus separation (-1.0 to 1.0)
   - Davies-Bouldin Index: Average similarity measure (lower is better)
   - Outlier / Noise Count: Specific to DBSCAN density clustering
"""

import logging
from typing import Any, Dict, Optional
import numpy as np
from scipy.stats import pearsonr
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    davies_bouldin_score,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    roc_auc_score,
    silhouette_score,
)

logger = logging.getLogger("ml_service.evaluate")


# =====================================================================
# Regression Evaluation
# =====================================================================

def evaluate_regression(
    actual_values: np.ndarray,
    predicted_values: np.ndarray,
    model_name: str = "Regression Model"
) -> Dict[str, float]:
    """Calculate comprehensive regression metrics on held-out test data.

    Args:
        actual_values: True target values (y_true).
        predicted_values: Model predictions (y_pred).
        model_name: Descriptive name for logging.

    Returns:
        Dict[str, float]: Dictionary containing MAE, RMSE, Pearson r, and R2.
    """
    mae = float(mean_absolute_error(actual_values, predicted_values))
    rmse = float(np.sqrt(mean_squared_error(actual_values, predicted_values)))
    r2 = float(r2_score(actual_values, predicted_values))

    # Pearson correlation coefficient between actual and predicted
    if len(actual_values) > 1 and np.std(predicted_values) > 1e-8:
        correlation, _ = pearsonr(actual_values, predicted_values)
        pearson_r = float(correlation)
    else:
        pearson_r = 0.0

    metrics = {
        "mae": round(mae, 4),
        "rmse": round(rmse, 4),
        "r2": round(r2, 4),
        "pearson_r": round(pearson_r, 4),
    }

    logger.info(
        "[%s] MAE: %.4f | RMSE: %.4f | R2: %.4f | Pearson r: %.4f",
        model_name, mae, rmse, r2, pearson_r
    )
    return metrics


# =====================================================================
# Classification Evaluation
# =====================================================================

def evaluate_classification(
    actual_classes: np.ndarray,
    predicted_classes: np.ndarray,
    predicted_probabilities: Optional[np.ndarray] = None,
    model_name: str = "Classification Model"
) -> Dict[str, float]:
    """Calculate comprehensive classification metrics including Sensitivity and Specificity.

    Args:
        actual_classes: True binary labels (0 or 1).
        predicted_classes: Predicted binary labels (0 or 1).
        predicted_probabilities: Probabilities for the positive class (class 1).
        model_name: Descriptive name for logging.

    Returns:
        Dict[str, float]: Metrics dictionary containing Sensitivity, Specificity,
                          Accuracy, Precision, F1, and ROC-AUC.
    """
    accuracy = float(accuracy_score(actual_classes, predicted_classes))
    precision = float(precision_score(actual_classes, predicted_classes, zero_division=0))
    sensitivity = float(recall_score(actual_classes, predicted_classes, zero_division=0))
    f1 = float(f1_score(actual_classes, predicted_classes, zero_division=0))

    # Specificity = TN / (TN + FP)
    tn, fp, fn, tp = confusion_matrix(actual_classes, predicted_classes, labels=[0, 1]).ravel()
    specificity = float(tn / (tn + fp)) if (tn + fp) > 0 else 0.0

    metrics = {
        "accuracy": round(accuracy, 4),
        "sensitivity": round(sensitivity, 4),
        "specificity": round(specificity, 4),
        "precision": round(precision, 4),
        "f1": round(f1, 4),
    }

    if predicted_probabilities is not None:
        try:
            auc = float(roc_auc_score(actual_classes, predicted_probabilities))
            metrics["roc_auc"] = round(auc, 4)
        except Exception as ex:
            logger.warning("ROC-AUC computation skipped: %s", ex)
            metrics["roc_auc"] = 0.0

    logger.info(
        "[%s] Sensitivity: %.4f | Specificity: %.4f | Prec: %.4f | F1: %.4f | AUC: %s",
        model_name, sensitivity, specificity, precision, f1, metrics.get("roc_auc", "N/A")
    )
    return metrics


# =====================================================================
# Clustering Evaluation
# =====================================================================

def evaluate_clustering(
    scaled_feature_matrix: np.ndarray,
    cluster_labels: np.ndarray,
    model_name: str = "Clustering Model"
) -> Dict[str, Any]:
    """Calculate unsupervised clustering metrics.

    Args:
        scaled_feature_matrix: Preprocessed feature vectors.
        cluster_labels: Cluster assignment per sample (noise is -1 in DBSCAN).
        model_name: Descriptive name for logging.

    Returns:
        Dict[str, Any]: Silhouette score, Davies-Bouldin index, cluster counts.
    """
    unique_labels = set(cluster_labels)
    # Exclude noise points (-1) when computing silhouette for core clusters if present
    non_noise_mask = cluster_labels != -1
    num_clusters = len(unique_labels - {-1})
    num_outliers = int(np.sum(cluster_labels == -1))

    metrics: Dict[str, Any] = {
        "num_clusters": num_clusters,
        "num_outliers": num_outliers,
        "outlier_percentage": round((num_outliers / len(cluster_labels)) * 100.0, 2),
    }

    if num_clusters >= 2 and np.sum(non_noise_mask) > num_clusters:
        try:
            sil = float(silhouette_score(scaled_feature_matrix[non_noise_mask], cluster_labels[non_noise_mask]))
            db_index = float(davies_bouldin_score(scaled_feature_matrix[non_noise_mask], cluster_labels[non_noise_mask]))
            metrics["silhouette_score"] = round(sil, 4)
            metrics["davies_bouldin_index"] = round(db_index, 4)
        except Exception as ex:
            logger.warning("Clustering score computation error: %s", ex)
            metrics["silhouette_score"] = None
            metrics["davies_bouldin_index"] = None
    else:
        metrics["silhouette_score"] = None
        metrics["davies_bouldin_index"] = None

    logger.info(
        "[%s] Clusters: %d | Outliers: %d (%.1f%%) | Silhouette: %s",
        model_name, num_clusters, num_outliers, metrics["outlier_percentage"], metrics.get("silhouette_score", "N/A")
    )
    return metrics


# =====================================================================
# Human-Readable Formatted Comparison Tables
# =====================================================================

def format_regression_comparison(
    ridge_metrics: Dict[str, float],
    poly_metrics: Dict[str, float],
    name_a: str = "Ridge (Linear)",
    name_b: str = "Polynomial Ridge"
) -> str:
    """Generate a clean ASCII comparison table between two regression models."""
    header = f"{'Metric Description':<28} | {name_a:<22} | {name_b:<22} | {'Advantage'}"
    sep = "=" * len(header)
    dash = "-" * len(header)

    rows = []
    metric_labels = [
        ("mae", "MAE (Lower is Better)"),
        ("rmse", "RMSE (Lower is Better)"),
        ("r2", "R2 Score (Higher is Better)"),
        ("pearson_r", "Pearson r (Higher is Better)"),
    ]

    for key, label in metric_labels:
        val_a = ridge_metrics.get(key, 0.0)
        val_b = poly_metrics.get(key, 0.0)

        if key in ("mae", "rmse"):
            winner = name_a if val_a <= val_b else name_b
        else:
            winner = name_a if val_a >= val_b else name_b

        rows.append(f"{label:<28} | {val_a:<22.4f} | {val_b:<22.4f} | {winner}")

    return f"\n{sep}\n{header}\n{dash}\n" + "\n".join(rows) + f"\n{sep}\n"


def format_classification_comparison(
    svm_metrics: Dict[str, float],
    rf_metrics: Dict[str, float],
    name_a: str = "SVM (RBF Kernel)",
    name_b: str = "Random Forest"
) -> str:
    """Generate a clean ASCII comparison table between two classification models."""
    header = f"{'Metric Description':<30} | {name_a:<22} | {name_b:<22} | {'Advantage'}"
    sep = "=" * len(header)
    dash = "-" * len(header)

    rows = []
    metric_labels = [
        ("sensitivity", "Sensitivity (Recall Placed)"),
        ("specificity", "Specificity (Catch At-Risk)"),
        ("precision", "Precision (Placement Quality)"),
        ("f1", "F1-Score (Balanced Quality)"),
        ("roc_auc", "ROC-AUC (Discrimination)"),
    ]

    for key, label in metric_labels:
        val_a = svm_metrics.get(key, 0.0)
        val_b = rf_metrics.get(key, 0.0)
        winner = name_a if val_a >= val_b else name_b
        rows.append(f"{label:<30} | {val_a:<22.4f} | {val_b:<22.4f} | {winner}")

    return f"\n{sep}\n{header}\n{dash}\n" + "\n".join(rows) + f"\n{sep}\n"
