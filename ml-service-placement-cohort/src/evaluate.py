"""Evaluation Metrics and Comparison Formatters.

Student Success Platform - ML Microservice (Sections 2 & 3: Classification & Clustering)
"""

import logging
from typing import Any, Dict, Optional
import numpy as np
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    davies_bouldin_score,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    silhouette_score,
)

logger = logging.getLogger("ml_service.evaluate")


def evaluate_classification(
    actual_classes: np.ndarray,
    predicted_classes: np.ndarray,
    predicted_probabilities: Optional[np.ndarray] = None,
    model_name: str = "Classification Model",
) -> Dict[str, float]:
    """Calculate classification metrics including Sensitivity, Specificity, Precision, F1, and ROC-AUC."""
    accuracy = float(accuracy_score(actual_classes, predicted_classes))
    precision = float(precision_score(actual_classes, predicted_classes, zero_division=0))
    sensitivity = float(recall_score(actual_classes, predicted_classes, zero_division=0))
    f1 = float(f1_score(actual_classes, predicted_classes, zero_division=0))

    tn, fp, fn, tp = confusion_matrix(actual_classes, predicted_classes, labels=[0, 1]).ravel()
    specificity = float(tn / (tn + fp)) if (tn + fp) > 0 else 0.0

    metrics: Dict[str, float] = {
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


def evaluate_clustering(
    scaled_feature_matrix: np.ndarray,
    cluster_labels: np.ndarray,
    model_name: str = "Clustering Model",
) -> Dict[str, Any]:
    """Calculate unsupervised clustering metrics (Silhouette, Davies-Bouldin, Outlier counts)."""
    unique_labels = set(cluster_labels)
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


def format_classification_comparison(
    svm_metrics: Dict[str, float],
    rf_metrics: Dict[str, float],
    name_a: str = "SVM (RBF Kernel)",
    name_b: str = "Random Forest",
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
