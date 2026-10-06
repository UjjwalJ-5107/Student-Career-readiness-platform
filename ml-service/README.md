# Student Success Platform — Machine Learning Microservice

Production-grade Machine Learning Microservice built with **FastAPI** and **scikit-learn** to provide student performance forecasting and career placement readiness scoring for the Student Success Platform.

---

## Architecture & Directory Layout

```text
ml-service/
  ├── data/
  │    └── students.csv              # Synthetic student dataset (1,000 samples)
  ├── models/
  │    ├── academic_model_v1.joblib  # Serialized best academic pipeline (StandardScaler + RandomForestRegressor)
  │    ├── placement_model_v1.joblib # Serialized placement pipeline (StandardScaler + RandomForestClassifier)
  │    └── metadata.json             # Model training metadata, comparison, and evaluation metrics
  ├── src/
  │    ├── __init__.py
  │    ├── preprocessing.py          # Synthetic dataset generator, schema definitions, input validation
  │    ├── evaluate.py               # Metric computation (MAE, RMSE, R2, classification metrics)
  │    ├── train.py                  # Training pipeline, train/test split, model comparison & serialization
  │    └── predict.py                # Model inference service, confidence notes, input parsing
  ├── tests/
  │    └── test_ml_service.py        # Comprehensive test suite (unit and endpoint integration tests)
  ├── requirements.txt               # Service dependencies
  ├── app.py                         # FastAPI application and REST endpoints
  └── README.md                      # Service documentation
```

---

## 1. Quick Start

### Prerequisites
- Python 3.10+ (tested on Python 3.14)
- `pip`

### Installation
From the `ml-service/` directory:

```bash
# Install dependencies
pip install -r requirements.txt
```

### Model Training & Verification
If models have not yet been trained or to retrain with fresh synthetic data:

```bash
# Run training pipeline (compares LinearRegression baseline vs RandomForestRegressor)
python src/train.py

# To force regeneration of synthetic student dataset:
python src/train.py --regenerate
```

### Run the FastAPI Microservice
```bash
# Launch server with hot reloading
uvicorn app:app --port 8000 --reload
```

The service will be accessible at `http://localhost:8000`. Interactive OpenAPI documentation is available at `http://localhost:8000/docs`.

---

## 2. Model Training & Leakage Prevention

### Synthetic Data Generator (`src/preprocessing.py`)
Generates 1,000 realistic student records incorporating academic continuity, non-linear attendance threshold penalties (<75%), practical projects propensity, and technical diagnostic scores:
- `previous_cgpa`: $[4.0, 10.0]$
- `attendance_pct`: $[45.0, 100.0]$
- `internal_avg`: $[35.0, 100.0]$
- `dsa_score`: $[20.0, 100.0]$
- `dbms_score`: $[25.0, 100.0]$
- `projects_count`: $[0, 8]$
- `internship_months`: $[0, 12]$
- `next_cgpa`: Continuous target $[0.0, 10.0]$
- `placement_cleared`: Binary target $\{0, 1\}$

### Data Leakage Prevention
- The dataset is partitioned into an **80/20 train/test split** (`train_test_split(..., test_size=0.20, random_state=42)`) **BEFORE** fitting any `StandardScaler` or transformer.
- Feature scaling is encapsulated strictly within `sklearn.pipeline.Pipeline`, guaranteeing that mean and standard deviation parameters are derived solely from training folds.

### Model Comparison Results (Held-out 20% Test Set)

| Metric | Linear Regression (Baseline) | Random Forest Regressor | Selected Winner |
| :--- | :--- | :--- | :--- |
| **MAE (Lower)** | `0.1912` | **`0.1817`** | **Random Forest** |
| **RMSE (Lower)** | `0.2435` | **`0.2302`** | **Random Forest** |
| **$R^2$ (Higher)** | `0.9600` | **`0.9642`** | **Random Forest** |

- **Placement Readiness Classifier**:
  - Accuracy: `83.0%`
  - Precision: `83.7%`
  - Recall: `96.8%`
  - F1 Score: `89.8%`
  - ROC-AUC: `0.8319`

---

## 3. REST API Specification

### Health Check: `GET /health`
Verifies microservice uptime and model availability.

```bash
curl -X GET http://localhost:8000/health
```

**Response (`200 OK`)**:
```json
{
  "status": "healthy",
  "service": "student-success-ml",
  "version": "1.0.0",
  "academicModelLoaded": true,
  "placementModelLoaded": true
}
```

---

### Academic Prediction: `POST /predict/academic`
Forecasts next-semester CGPA. Accepts both `camelCase` (matching Java Spring Boot DTOs) and `snake_case`.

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

**Response (`200 OK`)**:
```json
{
  "prediction": 8.01,
  "modelVersion": "academic-rf-v1.0",
  "confidenceNote": "High confidence: Feature profile aligns closely with normative training distribution."
}
```

---

### Placement Readiness: `POST /predict/placement`
Computes career placement readiness score (0-100), qualification probability, and risk tier.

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

**Response (`200 OK`)**:
```json
{
  "prediction": 85.34,
  "modelVersion": "placement-rf-v1.0",
  "confidenceNote": "Excellent candidacy: High technical scores, solid projects, and competitive academic baseline.",
  "placementProbability": 0.8534,
  "readinessCategory": "High Placement Readiness"
}
```

---

## 4. Integration with Spring Boot Backend

The REST contracts are strictly aligned with `backend/src/main/java/com/student_success/ml/FastApiMLClient.java`:
- Spring Boot `PredictionRequestDto` serialized JSON matches the endpoint schema directly.
- Spring Boot `PredictionResponseDto` deserializes `{ "prediction": float, "modelVersion": str, "confidenceNote": str }` directly from both `/predict/academic` and `/predict/placement`.

---

## 5. Running Automated Tests

```bash
pytest tests -v
```
