# Student Success Platform — ML Microservice (Academic & Placement Edition)

Standalone ML Microservice covering **Section 1 (Academic Regression: Linear Ridge vs. Polynomial Ridge)** and **Section 2 (Placement Classification: SVM vs. Random Forest)**.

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
- `POST /predict/academic` (Spring Boot compatible)
- `POST /predict/placement` (Spring Boot compatible)
- `GET /models/benchmark` (Comparative metrics for Sections 1 & 2)
