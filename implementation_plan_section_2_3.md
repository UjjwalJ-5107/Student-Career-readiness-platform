# Implementation Plan 1: `ml-service-placement-cohort/` (Sections 2 & 3)

This plan defines a completely standalone, self-contained ML microservice folder named **`ml-service-placement-cohort/`** implementing **Section 2 (Placement Classification)** and **Section 3 (Cohort Clustering)** from the comparative architecture. Renaming this folder to `ml-service` makes it an immediate drop-in replacement for Docker, Uvicorn, and the Spring Boot backend.

---

## 1. Folder Structure

```text
ml-service-placement-cohort/
  ├── notebooks/
  │    └── placement_cohort_experiments.ipynb  # Interactive notebook for Sections 2 & 3 only
  ├── data/
  │    └── students.csv                      # Synthetic student dataset (1,000 records)
  ├── models/
  │    ├── placement_model_v1.joblib         # Winning classifier pipeline (SVM or Random Forest)
  │    ├── clustering_model_v1.joblib        # Dual Hierarchical + DBSCAN clustering artifact
  │    └── model_benchmarks.json             # Benchmark results for Sections 2 & 3
  ├── src/
  │    ├── __init__.py
  │    ├── preprocessing.py                  # Feature schemas, synthetic generator, StandardScaler/Imputer
  │    ├── evaluate.py                       # Classification (Sensitivity, Specificity, AUC) & Clustering metrics
  │    ├── train.py                          # Comparative training for Sections 2 & 3 only
  │    └── predict.py                        # Inference for placement readiness & cohort/anomaly detection
  ├── tests/
  │    └── test_ml_service.py                # Unit & integration tests for Sections 2 & 3
  ├── requirements.txt
  ├── Dockerfile
  ├── app.py                                 # FastAPI service
  └── README.md
```

---

## 2. Included ML Sections

### Section 2: Career Placement Readiness (Classification)
- **Models Compared** (80/20 leakage-free train/test split, `SimpleImputer` + `StandardScaler` inside `Pipeline`):
  - **Model A**: Support Vector Machine (`CalibratedClassifierCV(SVC(kernel="rbf", class_weight="balanced"))`)
  - **Model B**: Random Forest Classifier (`RandomForestClassifier(n_estimators=150, max_depth=8, class_weight="balanced")`)
- **Evaluation Metrics**: Sensitivity (Recall), Specificity, Precision, F1-Score, ROC-AUC, and Gini Feature Importances.
- **Export**: Winning pipeline serialized to `models/placement_model_v1.joblib`.

### Section 3: Student Personas & Anomaly Detection (Clustering)
- **Models Compared** (fitted on standardized feature vectors):
  - **Model A**: Hierarchical Agglomerative Clustering (`AgglomerativeClustering(n_clusters=4, linkage="ward")`) mapped to 4 ranked advising tiers.
  - **Model B**: DBSCAN (`DBSCAN(eps=1.35, min_samples=6)`) isolating statistical outlier trajectories as Noise (`-1`).
- **Evaluation Metrics**: Silhouette Score, Davies-Bouldin Index, Cluster Sizes, Outlier Percentage.
- **Export**: Dual clustering artifact (`hierarchical_centroids`, `hierarchical_tier_mapping`, `dbscan_centroids`, `dbscan_eps`) serialized to `models/clustering_model_v1.joblib`.

*(Section 1 Academic Regression training, pipelines, and notebooks are excluded from this folder.)*

---

## 3. FastAPI Endpoints & Spring Boot Compatibility

| Endpoint | Method | Behavior |
| :--- | :--- | :--- |
| `/health` | GET | Returns `status: "healthy"`, `placementModelLoaded`, and `clusteringModelLoaded`. |
| `/predict/placement` | POST | Runs winning Section 2 classifier; returns Spring Boot-compatible `PredictionResponseDto` (`prediction`, `modelVersion`, `confidenceNote`, plus `placementProbability`, `readinessCategory`, `topPredictors`). |
| `/predict/cohort` | POST | Runs Section 3 clustering; returns `hierarchicalTier`, `isAnomaly`, `dbscanCluster`, and `advisingActionPlan`. |
| `/models/benchmark` | GET | Returns JSON comparison benchmarks for Sections 2 & 3. |
| `/predict/academic` | POST | Returns `501 Not Implemented` (triggering Spring Boot's built-in `FastApiMLClient.generateAcademicFallback`) so the Java backend never breaks if it calls `/predict/academic` while this folder is active as `ml-service`. |

---

## 4. Drop-In Replacement Guarantees

- **Zero external path dependencies**: All imports resolve relative to the folder root (`PROJECT_ROOT = Path(__file__).resolve().parent.parent`).
- **Docker & Uvicorn ready**: Identical `Dockerfile` (`EXPOSE 8000`, `uvicorn app:app --host 0.0.0.0 --port 8000`) and `requirements.txt`.
- **Interactive Notebook**: `notebooks/placement_cohort_experiments.ipynb` visualizes ROC curves, Gini feature importances, the Hierarchical dendrogram, and the DBSCAN density/outlier scatter plot.

---

## 5. Verification Plan

1. Run `python src/train.py` inside `ml-service-placement-cohort/` and verify `placement_model_v1.joblib`, `clustering_model_v1.joblib`, and `model_benchmarks.json` are generated.
2. Run `pytest tests -v` to verify preprocessing, Section 2 & 3 metrics, predictor outputs, and all FastAPI endpoints.
3. Validate `notebooks/placement_cohort_experiments.ipynb` headless cell execution.
