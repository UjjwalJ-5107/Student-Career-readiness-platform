"""FastAPI Microservice for Student Success Platform (Sections 2 & 3: Placement & Cohort).

Production REST API providing Placement Readiness and Unsupervised Cohort / Anomaly Detection.
"""

from contextlib import asynccontextmanager
import logging
from typing import Any, Dict, List, Optional
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field

from src.predict import PlacementCohortPredictor

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("ml_service.app")

predictor: Optional[PlacementCohortPredictor] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle manager: loads placement and clustering models on startup."""
    global predictor
    logger.info("Starting Student Success ML Microservice (Placement & Cohort Edition)...")
    predictor = PlacementCohortPredictor()
    app.state.predictor = predictor
    logger.info(
        "ML Service initialized. Placement: %s | Clustering: %s",
        "READY" if predictor.is_placement_ready else "OFFLINE",
        "READY" if predictor.is_clustering_ready else "OFFLINE",
    )
    yield
    logger.info("Stopping ML Microservice.")


app = FastAPI(
    title="Student Success Platform - ML Microservice (Placement & Cohort)",
    description=(
        "Production ML microservice providing career placement readiness scoring "
        "and unsupervised cohort/anomaly detection (Sections 2 & 3)."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_predictor() -> PlacementCohortPredictor:
    """Retrieve or lazily initialize the singleton predictor instance."""
    global predictor
    if hasattr(app.state, "predictor") and app.state.predictor is not None:
        return app.state.predictor
    if predictor is None:
        predictor = PlacementCohortPredictor()
        app.state.predictor = predictor
    return predictor


class StudentFeatureRequest(BaseModel):
    """Payload representing student indicators (camelCase & snake_case)."""
    model_config = ConfigDict(populate_by_name=True)

    previousCgpa: float = Field(..., alias="previous_cgpa", ge=0.0, le=10.0, examples=[7.8])
    attendancePct: float = Field(..., alias="attendance_pct", ge=0.0, le=100.0, examples=[85.0])
    internalAvg: float = Field(..., alias="internal_avg", ge=0.0, le=100.0, examples=[75.0])
    dsaScore: float = Field(..., alias="dsa_score", ge=0.0, le=100.0, examples=[80.0])
    dbmsScore: float = Field(..., alias="dbms_score", ge=0.0, le=100.0, examples=[78.0])
    projectsCount: int = Field(..., alias="projects_count", ge=0, le=50, examples=[3])
    internshipMonths: int = Field(..., alias="internship_months", ge=0, le=60, examples=[2])


class PlacementPredictionResponse(BaseModel):
    """Placement readiness prediction response adhering to Spring Boot contract."""
    prediction: float
    modelVersion: str
    confidenceNote: str
    placementProbability: Optional[float] = None
    readinessCategory: Optional[str] = None
    topPredictors: Optional[List[str]] = None


class CohortPredictionResponse(BaseModel):
    """Unsupervised student cohort and anomaly detection response."""
    hierarchicalTier: str
    isAnomaly: bool
    dbscanCluster: int
    advisingActionPlan: str


class HealthResponse(BaseModel):
    """Health check status response."""
    status: str
    service: str
    edition: str
    version: str
    placementModelLoaded: bool
    clusteringModelLoaded: bool


@app.get("/", summary="Root Status", tags=["System"])
async def root():
    return {
        "service": "Student Success Platform - ML Microservice (Placement & Cohort)",
        "status": "online",
        "documentation": "/docs",
        "health": "/health",
        "benchmarks": "/models/benchmark",
    }


@app.get("/health", response_model=HealthResponse, summary="Microservice Health Check", tags=["System"])
async def health_check():
    """Returns runtime health status and model readiness inventory."""
    current_predictor = get_predictor()
    plac_ok = current_predictor.is_placement_ready
    clust_ok = current_predictor.is_clustering_ready

    return HealthResponse(
        status="healthy" if (plac_ok and clust_ok) else "degraded",
        service="student-success-ml",
        edition="placement-cohort",
        version="1.0.0",
        placementModelLoaded=plac_ok,
        clusteringModelLoaded=clust_ok,
    )


@app.post(
    "/predict/academic",
    summary="Academic Prediction (Not Included in This Edition)",
    tags=["Predictions"],
)
async def predict_academic_unavailable(request: StudentFeatureRequest):
    """Section 1 (Academic Regression) is excluded from this edition.

    Returns HTTP 501 so FastApiMLClient.java gracefully invokes its built-in fallback.
    """
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Academic regression model is not included in the placement-cohort edition.",
    )


@app.post(
    "/predict/placement",
    response_model=PlacementPredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict Placement Readiness",
    tags=["Predictions"],
)
async def predict_placement(request: StudentFeatureRequest):
    """Compute placement readiness index (0-100), probability, and top factor weights."""
    try:
        current_predictor = get_predictor()
        payload = request.model_dump(by_alias=False)
        result = current_predictor.predict_placement(payload)
        return PlacementPredictionResponse(**result)
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(ve))
    except Exception as ex:
        logger.exception("Inference error in placement prediction: %s", ex)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(ex))


@app.post(
    "/predict/cohort",
    response_model=CohortPredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Discover Student Persona & Anomaly Status",
    tags=["Analytics"],
)
async def predict_cohort(request: StudentFeatureRequest):
    """Assign student to an unsupervised advising persona and evaluate statistical anomaly risk."""
    try:
        current_predictor = get_predictor()
        payload = request.model_dump(by_alias=False)
        result = current_predictor.predict_cohort(payload)
        return CohortPredictionResponse(**result)
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(ve))
    except Exception as ex:
        logger.exception("Inference error in cohort prediction: %s", ex)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(ex))


@app.get("/models/benchmark", summary="Model Benchmarking Comparison", tags=["Analytics"])
async def get_model_benchmarks() -> Dict[str, Any]:
    """Retrieve comparative benchmarks for Placement Classification and Cohort Clustering."""
    current_predictor = get_predictor()
    if current_predictor.benchmarks_data:
        return current_predictor.benchmarks_data
    return {
        "status": "No benchmarks loaded",
        "note": "Execute python src/train.py to generate comparative benchmarks.",
    }
