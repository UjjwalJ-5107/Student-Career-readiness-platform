# Implementation Plan 2: `ml-service-academic-placement/` (Sections 1 & 2)

This plan defines a completely standalone, self-contained ML microservice folder named **`ml-service-academic-placement/`** implementing **Section 1 (Academic Regression)** and **Section 2 (Placement Classification)** from the comparative architecture. Renaming this folder to `ml-service` makes it an immediate drop-in replacement for Docker, Uvicorn, and the Spring Boot backend.

---

## 1. Folder Structure

```text
ml-service-academic-placement/
  ├── notebooks/
  │    └── academic_placement_experiments.ipynb  # Interactive notebook for Sections 1 & 2 only
  ├── data/
  │    └── students.csv                        # Synthetic student dataset (1,000 records)
  ├── models/
  │    ├── academic_model_v1.joblib            # Winning regression pipeline (Ridge or Polynomial Ridge)
  │    ├── placement_model_v1.joblib           # Winning classification pipeline (SVM or Random Forest)
  │    └── model_benchmarks.json               # Benchmark results for Sections 1 & 2
  ├── src/
  │    ├── __init__.py
  │    ├── preprocessing.py                    # Feature schemas, synthetic generator, linear & poly preprocessors
  │    ├── evaluate.py                         # Regression (MAE, RMSE, R2, Pearson r) & Classification metrics
  │    ├── train.py                            # Comparative training for Sections 1 & 2 only
  │    └── predict.py                          # Inference for academic CGPA & placement readiness
  ├── tests/
  │    └── test_ml_service.py                  # Unit & integration tests for Sections 1 & 2
  ├── requirements.txt
  ├── Dockerfile
  ├── app.py                                   # FastAPI service
  └── README.md
```

---

## 2. Included ML Sections

### Section 1: Academic CGPA Forecasting (Regression)
- **Models Compared** (80/20 leakage-free train/test split, `SimpleImputer` + `StandardScaler` inside `Pipeline`):
  - **Model A**: Linear Ridge Regression (`RidgeCV(alphas=np.logspace(-3, 3, 50), cv=5)`)
  - **Model B**: Polynomial Ridge Regression (`PolynomialFeatures(degree=2, interaction_only=True, include_bias=False)` + `RidgeCV`)
- **Evaluation Metrics**: MAE, RMSE, $R^2$ Score, Pearson Correlation ($r$), and selected $\alpha$.
- **Export**: Winning pipeline serialized to `models/academic_model_v1.joblib`.

### Section 2: Career Placement Readiness (Classification)
- **Models Compared** (same 80/20 train/test split):
  - **Model A**: Support Vector Machine (`CalibratedClassifierCV(SVC(kernel="rbf", class_weight="balanced"))`)
  - **Model B**: Random Forest Classifier (`RandomForestClassifier(n_estimators=150, max_depth=8, class_weight="balanced")`)
- **Evaluation Metrics**: Sensitivity (Recall), Specificity, Precision, F1-Score, ROC-AUC, and Gini Feature Importances.
- **Export**: Winning pipeline serialized to `models/placement_model_v1.joblib`.

*(Section 3 Unsupervised Cohort Clustering training, pipelines, and notebooks are excluded from this folder.)*

---

## 3. FastAPI Endpoints & Spring Boot Compatibility

| Endpoint | Method | Behavior |
| :--- | :--- | :--- |
| `/health` | GET | Returns `status: "healthy"`, `academicModelLoaded`, and `placementModelLoaded`. |
| `/predict/academic` | POST | Runs winning Section 1 regressor; returns Spring Boot-compatible `PredictionResponseDto` (`prediction`, `modelVersion`, `confidenceNote`, `modelType`). |
| `/predict/placement` | POST | Runs winning Section 2 classifier; returns Spring Boot-compatible `PredictionResponseDto` (`prediction`, `modelVersion`, `confidenceNote`, plus `placementProbability`, `readinessCategory`, `topPredictors`). |
| `/models/benchmark` | GET | Returns JSON comparison benchmarks for Sections 1 & 2. |

---

## 4. Drop-In Replacement Guarantees

- **Zero external path dependencies**: All imports resolve relative to the folder root (`PROJECT_ROOT = Path(__file__).resolve().parent.parent`).
- **Docker & Uvicorn ready**: Identical `Dockerfile` (`EXPOSE 8000`, `uvicorn app:app --host 0.0.0.0 --port 8000`) and `requirements.txt`.
- **Interactive Notebook**: `notebooks/academic_placement_experiments.ipynb` visualizes feature correlations, Actual vs. Predicted CGPA plots, ROC curves, and Gini feature importances.

---

## 5. Verification Plan

1. Run `python src/train.py` inside `ml-service-academic-placement/` and verify `academic_model_v1.joblib`, `placement_model_v1.joblib`, and `model_benchmarks.json` are generated.
2. Run `pytest tests -v` to verify preprocessing, Section 1 & 2 metrics, predictor outputs, and all FastAPI endpoints.
3. Validate `notebooks/academic_placement_experiments.ipynb` headless cell execution.
