"""Model Evaluation Metrics and Logging Utilities.

Student Success Platform - ML Microservice
"""

import logging
from typing import Dict, Any, Optional
import numpy as np
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    root_mean_squared_error,
    r2_score,
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
)

logger = logging.getLogger(__name__)


def compute_rmse(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    """Compute Root Mean Squared Error (RMSE) compatible across scikit-learn versions."""
    try:
        return float(root_mean_squared_error(y_true, y_pred))
    except (AttributeError, ImportError):
        return float(np.sqrt(mean_squared_error(y_true, y_pred)))


def evaluate_regression(
    y_true: np.ndarray,
    y_pred: np.ndarray,
    model_name: str = "Model"
) -> Dict[str, float]:
    """Calculate MAE, RMSE, and R2 regression metrics on held-out test data."""
    mae = float(mean_absolute_error(y_true, y_pred))
    rmse = compute_rmse(y_true, y_pred)
    r2 = float(r2_score(y_true, y_pred))

    metrics = {
        "mae": round(mae, 4),
        "rmse": round(rmse, 4),
        "r2": round(r2, 4),
    }

    logger.info(
        "[%s Evaluation] MAE: %.4f | RMSE: %.4f | R2 Score: %.4f",
        model_name,
        mae,
        rmse,
        r2,
    )
    return metrics


def evaluate_classification(
    y_true: np.ndarray,
    y_pred: np.ndarray,
    y_prob: Optional[np.ndarray] = None,
    model_name: str = "Classifier"
) -> Dict[str, float]:
    """Calculate classification performance metrics."""
    acc = float(accuracy_score(y_true, y_pred))
    prec = float(precision_score(y_true, y_pred, zero_division=0))
    rec = float(recall_score(y_true, y_pred, zero_division=0))
    f1 = float(f1_score(y_true, y_pred, zero_division=0))

    metrics = {
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1": round(f1, 4),
    }

    if y_prob is not None:
        try:
            auc = float(roc_auc_score(y_true, y_prob))
            metrics["roc_auc"] = round(auc, 4)
        except Exception as ex:
            logger.warning("Could not calculate ROC-AUC: %s", ex)

    logger.info(
        "[%s Evaluation] Acc: %.4f | Prec: %.4f | Rec: %.4f | F1: %.4f | AUC: %s",
        model_name,
        acc,
        prec,
        rec,
        f1,
        metrics.get("roc_auc", "N/A"),
    )
    return metrics


def format_regression_comparison(
    lr_metrics: Dict[str, float],
    rf_metrics: Dict[str, float]
) -> str:
    """Format tabular comparison between LinearRegression baseline and RandomForest."""
    header = f"{'Metric':<10} | {'Linear Regression (Baseline)':<28} | {'Random Forest Regressor':<24} | {'Winner':<10}"
    separator = "-" * len(header)
    rows = []
    for metric_key, label in [("mae", "MAE (Lower)"), ("rmse", "RMSE (Lower)"), ("r2", "R2 (Higher)")]:
        lr_val = lr_metrics.get(metric_key, 0.0)
        rf_val = rf_metrics.get(metric_key, 0.0)
        if metric_key in ("mae", "rmse"):
            winner = "Random Forest" if rf_val <= lr_val else "Linear Reg"
        else:
            winner = "Random Forest" if rf_val >= lr_val else "Linear Reg"
        rows.append(f"{label:<10} | {lr_val:<28.4f} | {rf_val:<24.4f} | {winner:<10}")

    return "\n" + separator + "\n" + header + "\n" + separator + "\n" + "\n".join(rows) + "\n" + separator
