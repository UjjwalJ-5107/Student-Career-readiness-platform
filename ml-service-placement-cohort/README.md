# Student Success Platform — ML Microservice (Placement & Cohort Edition)

Standalone ML Microservice covering **Section 2 (Placement Classification: SVM vs. Random Forest)** and **Section 3 (Cohort Clustering: Hierarchical Agglomerative vs. DBSCAN)**.

Rename this folder to `ml-service` to use it as a drop-in replacement for Docker, Uvicorn, and the Spring Boot backend.

## Quick Start

```bash
pip install -r requirements.txt
python src/train.py
pytest tests -v
uvicorn app:app --port 8000 --reload
```

## Endpoints

- `GET /health`
- `POST /predict/placement` (Spring Boot compatible)
- `POST /predict/cohort` (Hierarchical tier + DBSCAN anomaly detection)
- `GET /models/benchmark` (Comparative metrics for Sections 2 & 3)
- `POST /predict/academic` (Returns `501 Not Implemented` so Spring Boot triggers its built-in fallback)
