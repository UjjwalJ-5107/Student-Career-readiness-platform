# Student Success Platform — Machine Learning Microservice

Production-grade Machine Learning Microservice built with **FastAPI** and **scikit-learn** for the Student Success Platform.

This microservice provides **academic trajectory forecasting**, **career placement readiness qualification**, and **unsupervised student cohort/anomaly detection**. It features a **2-model comparative benchmarking architecture** across all categories and an interactive, human-readable Jupyter Notebook (`.ipynb`).

---

## 1. Directory Structure

```text
ml-service/
  ├── notebooks/
  │    └── student_success_ml_experiments.ipynb  # Interactive lab notebook with visual plots & analysis
  ├── data/
  │    └── students.csv                          # Multi-attribute student dataset (1,000 records)
  ├── models/
  │    ├── academic_model_v1.joblib              # Winning academic regression pipeline (Polynomial Ridge)
  │    ├── placement_model_v1.joblib             # Winning placement classification pipeline (Random Forest)
  │    ├── clustering_model_v1.joblib            # Dual Hierarchical + DBSCAN clustering models
  │    └── model_benchmarks.json                 # Complete comparative evaluation benchmarks
  ├── src/
  │    ├── __init__.py
  │    ├── preprocessing.py                      # Data generation, scaling, imputation, leakage prevention
  │    ├── evaluate.py                           # MAE, RMSE, R2, Pearson r, Sensitivity, Specificity, ROC-AUC
  │    ├── train.py                              # 2-model comparative training pipeline & artifact exporter
  │    └── predict.py                            # Inference service with advisor explanations & anomaly notes
  ├── tests/
  │    └── test_ml_service.py                    # Comprehensive test suite covering all 6 models & API
  ├── requirements.txt                           # Service & visualization dependencies
  ├── Dockerfile                                 # Multi-stage containerization
  ├── app.py                                     # FastAPI REST microservice
  └── README.md                                  # Service documentation
```

---

## 2. Model Benchmarking Architecture (2 Models per Category)

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                 COMPARATIVE STUDENT SUCCESS ML PLATFORM                     │
├─────────────────────┬──────────────────────────┬────────────────────────────┤
│ 1. REGRESSION       │ 2. CLASSIFICATION        │ 3. CLUSTERING              │
│    (Academic CGPA)  │    (Placement Readiness) │    (Cohort Discovery)      │
├─────────────────────┼──────────────────────────┼────────────────────────────┤
│ Model A:            │ Model A:                 │ Model A:                   │
│ Linear Ridge        │ Support Vector Machine   │ Hierarchical Agglomerative │
│ (L2 Regularization) │ (SVM with RBF Kernel)    │ (Ward's Linkage Tiers)     │
│                     │                          │                            │
│ Model B:            │ Model B:                 │ Model B:                   │
│ Polynomial Ridge    │ Random Forest Classifier │ DBSCAN                     │
│ (Degree-2 Synergy)  │ (Bagging Ensemble)       │ (Density & Anomaly Noise)  │
├─────────────────────┼──────────────────────────┼────────────────────────────┤
│ Metrics:            │ Metrics:                 │ Metrics:                   │
│ MAE, RMSE, R2,      │ Sensitivity, Specificity,│ Silhouette Score,          │
│ Pearson Corr (r)    │ Precision, F1, ROC-AUC   │ Davies-Bouldin, Outliers % │
└─────────────────────┴──────────────────────────┴────────────────────────────┘
```

### Benchmark Results on Held-Out Test Data (20% Split):

#### Category 1: Academic CGPA Regression (`next_cgpa`)
| Metric Description | Linear Ridge | Polynomial Ridge | Selected Advantage |
| :--- | :--- | :--- | :--- |
| **MAE (Lower is Better)** | `0.1579` | **`0.1508`** | **Polynomial Ridge** |
| **RMSE (Lower is Better)** | `0.2032` | **`0.1892`** | **Polynomial Ridge** |
| **$R^2$ Score (Higher is Better)** | `0.9726` | **`0.9762`** | **Polynomial Ridge** |
| **Pearson Correlation $r$** | `0.9863` | **`0.9883`** | **Polynomial Ridge** |

*Winner Deployed*: `academic-ridge-poly-v1.0` (Saved to `models/academic_model_v1.joblib`).

#### Category 2: Career Placement Readiness (`placement_cleared`)
| Metric Description | SVM (RBF Kernel) | Random Forest | Selected Advantage |
| :--- | :--- | :--- | :--- |
| **Sensitivity (Recall Placed)** | **`0.8451`** | `0.7606` | SVM (RBF Kernel) |
| **Specificity (Catch At-Risk)** | `0.3793` | **`0.6207`** | **Random Forest** |
| **Precision (Placement Quality)** | `0.7692` | **`0.8308`** | **Random Forest** |
| **F1-Score (Balanced Quality)** | **`0.8054`** | `0.7941` | SVM (RBF Kernel) |
| **ROC-AUC (Discrimination)** | `0.7353` | **`0.7436`** | **Random Forest** |

*Winner Deployed*: `placement-rf-v1.0` (Saved to `models/placement_model_v1.joblib`).

#### Category 3: Cohort Clustering & Anomaly Detection
- **Hierarchical Agglomerative Clustering**: Discovers 4 intuitive academic progression tiers:
  - *Tier 1: High-Performance Leaders* (Mean CGPA: ~8.9)
  - *Tier 2: Solid Academic Core* (Mean CGPA: ~7.6)
  - *Tier 3: Practical-Heavy / Theory Deficit* (Mean CGPA: ~6.8)
  - *Tier 4: Priority Advising Intervention* (Mean CGPA: ~5.4)
- **DBSCAN Density Clustering**: Identifies dense cohorts and automatically flags **16.3% anomalous student trajectories** (Noise Label `-1`) for faculty intervention.
- *Deployed*: `models/clustering_model_v1.joblib`.

---

## 3. Quick Start

### Installation
From the `ml-service/` directory:

```bash
pip install -r requirements.txt
```

### Train & Benchmark Models
```bash
# Run 2-model comparative training across all 3 categories
python src/train.py

# Force regeneration of synthetic student dataset (1,000 records)
python src/train.py --regenerate
```

### Launch the Microservice
```bash
uvicorn app:app --port 8000 --reload
```
Interactive OpenAPI documentation will be accessible at `http://localhost:8000/docs`.

### Interactive Jupyter Notebook Lab
Open and run the educational walkthrough:
```bash
jupyter notebook notebooks/student_success_ml_experiments.ipynb
```

---

## 4. REST API Endpoints

### 1. Health Check: `GET /health`
```bash
curl -X GET http://localhost:8000/health
```
```json
{
  "status": "healthy",
  "service": "student-success-ml",
  "version": "1.0.0",
  "academicModelLoaded": true,
  "placementModelLoaded": true,
  "clusteringModelLoaded": true
}
```

### 2. Academic CGPA Forecast: `POST /predict/academic`
Accepts Spring Boot camelCase (`PredictionRequestDto`) or Python snake_case.

```bash
curl -X POST http://localhost:8000/predict/academic \
  -H "Content-Type: application/json" \
  -d '{
    "previousCgpa": 7.8,
    "attendancePct": 85.0,
    "internalAvg": 75.0,
    "dsaScore": 80.0,
    "dbmsScore": 78.0,
    "projectsCount": 3,
    "internshipMonths": 2
  }'
```
```json
{
  "prediction": 7.97,
  "modelVersion": "academic-ridge-poly-v1.0",
  "confidenceNote": "High confidence: Feature profile aligns with normative academic distribution.",
  "modelType": "Polynomial Ridge Regression"
}
```

### 3. Placement Readiness Qualification: `POST /predict/placement`
```bash
curl -X POST http://localhost:8000/predict/placement \
  -H "Content-Type: application/json" \
  -d '{
    "previousCgpa": 8.2,
    "attendancePct": 88.0,
    "internalAvg": 80.0,
    "dsaScore": 85.0,
    "dbmsScore": 82.0,
    "projectsCount": 4,
    "internshipMonths": 3
  }'
```
```json
{
  "prediction": 97.59,
  "modelVersion": "placement-rf-v1.0",
  "confidenceNote": "Strong candidate: High technical proficiency and verified hands-on project depth.",
  "placementProbability": 0.9759,
  "readinessCategory": "High Placement Readiness",
  "topPredictors": [
    "previous_cgpa (20.2%)",
    "projects_count (16.3%)",
    "dsa_score (15.8%)"
  ]
}
```

### 4. Cohort Personas & Anomaly Detection: `POST /predict/cohort`
```bash
curl -X POST http://localhost:8000/predict/cohort \
  -H "Content-Type: application/json" \
  -d '{
    "previousCgpa": 6.2,
    "attendancePct": 60.0,
    "internalAvg": 52.0,
    "dsaScore": 45.0,
    "dbmsScore": 42.0,
    "projectsCount": 0,
    "internshipMonths": 0
  }'
```
```json
{
  "hierarchicalTier": "Tier 4: Priority Advising Intervention",
  "isAnomaly": false,
  "dbscanCluster": 0,
  "advisingActionPlan": "Schedule mandatory weekly faculty counseling and diagnostic lab remediation."
}
```

### 5. Benchmark Telemetry: `GET /models/benchmark`
Returns the complete JSON telemetry comparing all 6 models with training metrics.

---

## 5. Integration with Spring Boot Backend

The REST contracts are strictly aligned with `backend/src/main/java/com/student_success/ml/FastApiMLClient.java`:
- Spring Boot `PredictionRequestDto` JSON maps directly to all `/predict/*` endpoints.
- Spring Boot `PredictionResponseDto` deserializes `{ "prediction": BigDecimal, "modelVersion": String, "confidenceNote": String }` seamlessly.

---

## 6. Automated Testing

Run the test suite with `pytest`:

```bash
pytest tests -v
```
All 14 unit and integration tests validate preprocessing, metrics, inference, and API endpoints.
