"""Evaluation Metrics and Comparison Formatters.

Student Success Platform - ML Microservice (Sections 1 & 2: Regression & Classification)
"""

import logging
from typing import Dict, Optional
import numpy as np
from scipy.stats import pearsonr
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    roc_auc_score,
)

logger = logging.getLogger("ml_service.evaluate")


def evaluate_regression(
    actual_values: np.ndarray,
    predicted_values: np.ndarray,
    model_name: str = "Regression Model",
) -> Dict[str, float]:
    """Calculate MAE, RMSE, R2, and Pearson r on held-out test data."""
    mae = float(mean_absolute_error(actual_values, predicted_values))
    rmse = float(np.sqrt(mean_squared_error(actual_values, predicted_values)))
    r2 = float(r2_score(actual_values, predicted_values))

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


def evaluate_classification(
    actual_classes: np.ndarray,
    predicted_classes: np.ndarray,
    predicted_probabilities: Optional[np.ndarray] = None,
    model_name: str = "Classification Model",
) -> Dict[str, float]:
    """Calculate Sensitivity, Specificity, Accuracy, Precision, F1, and ROC-AUC."""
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


def format_regression_comparison(
    ridge_metrics: Dict[str, float],
    poly_metrics: Dict[str, float],
    name_a: str = "Ridge (Linear)",
    name_b: str = "Polynomial Ridge",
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
        winner = (name_a if val_a <= val_b else name_b) if key in ("mae", "rmse") else (name_a if val_a >= val_b else name_b)
        rows.append(f"{label:<28} | {val_a:<22.4f} | {val_b:<22.4f} | {winner}")

    return f"\n{sep}\n{header}\n{dash}\n" + "\n".join(rows) + f"\n{sep}\n"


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
