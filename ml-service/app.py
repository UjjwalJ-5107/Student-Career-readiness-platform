"""FastAPI Microservice for Student Success Platform Predictions.

Production REST API providing Academic Forecasting, Placement Readiness,
and Unsupervised Student Persona / Anomaly Detection.
"""

from contextlib import asynccontextmanager
import logging
from typing import Any, Dict, List, Optional
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field

from src.predict import StudentSuccessPredictor

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("ml_service.app")

# Global singleton predictor instance
predictor: Optional[StudentSuccessPredictor] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle manager: loads models on startup."""
    global predictor
    logger.info("Starting Student Success Platform ML Microservice...")
    predictor = StudentSuccessPredictor()
    app.state.predictor = predictor
    logger.info(
        "ML Service initialized. Academic: %s | Placement: %s | Clustering: %s",
        "READY" if predictor.is_academic_ready else "OFFLINE",
        "READY" if predictor.is_placement_ready else "OFFLINE",
        "READY" if predictor.is_clustering_ready else "OFFLINE",
    )
    yield
    logger.info("Stopping ML Microservice.")


app = FastAPI(
    title="Student Success Platform - ML Microservice",
    description=(
        "Production ML microservice providing next-semester CGPA forecasting, "
        "career placement readiness scoring, and unsupervised cohort/anomaly detection."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_predictor() -> StudentSuccessPredictor:
    """Retrieve or lazily initialize the singleton predictor instance."""
    global predictor
    if hasattr(app.state, "predictor") and app.state.predictor is not None:
        return app.state.predictor
    if predictor is None:
        predictor = StudentSuccessPredictor()
        app.state.predictor = predictor
    return predictor


# =====================================================================
# Request and Response Schemas
# =====================================================================

class StudentFeatureRequest(BaseModel):
    """Payload representing student indicators.

    Accepts both camelCase (Java Spring Boot DTOs) and snake_case keys.
    """
    model_config = ConfigDict(populate_by_name=True)

    previousCgpa: float = Field(
        ...,
        alias="previous_cgpa",
        ge=0.0,
        le=10.0,
        description="Prior cumulative GPA (0.00 - 10.00)",
        examples=[7.8],
    )
    attendancePct: float = Field(
        ...,
        alias="attendance_pct",
        ge=0.0,
        le=100.0,
        description="Class attendance percentage (0.0 - 100.0)",
        examples=[85.0],
    )
    internalAvg: float = Field(
        ...,
        alias="internal_avg",
        ge=0.0,
        le=100.0,
        description="Internal examination average (0.0 - 100.0)",
        examples=[75.0],
    )
    dsaScore: float = Field(
        ...,
        alias="dsa_score",
        ge=0.0,
        le=100.0,
        description="Data Structures & Algorithms diagnostic score (0.0 - 100.0)",
        examples=[80.0],
    )
    dbmsScore: float = Field(
        ...,
        alias="dbms_score",
        ge=0.0,
        le=100.0,
        description="Database Management Systems diagnostic score (0.0 - 100.0)",
        examples=[78.0],
    )
    projectsCount: int = Field(
        ...,
        alias="projects_count",
        ge=0,
        le=50,
        description="Total completed technical projects count",
        examples=[3],
    )
    internshipMonths: int = Field(
        ...,
        alias="internship_months",
        ge=0,
        le=60,
        description="Accumulated internship months",
        examples=[2],
    )


class AcademicPredictionResponse(BaseModel):
    """Academic CGPA prediction response adhering to Spring Boot contract."""
    prediction: float = Field(..., description="Predicted next-semester CGPA (0.00 - 10.00)")
    modelVersion: str = Field(..., description="Version identifier of deployed regression model")
    confidenceNote: str = Field(..., description="Advisor-friendly confidence explanation")
    modelType: Optional[str] = Field(None, description="Model paradigm name")


class PlacementPredictionResponse(BaseModel):
    """Placement readiness prediction response adhering to Spring Boot contract."""
    prediction: float = Field(..., description="Placement readiness score index (0.00 - 100.00)")
    modelVersion: str = Field(..., description="Version identifier of deployed classification model")
    confidenceNote: str = Field(..., description="Actionable advising guidance note")
    placementProbability: Optional[float] = Field(None, description="Clearance probability (0.0000 - 1.0000)")
    readinessCategory: Optional[str] = Field(None, description="Readiness tier classification")
    topPredictors: Optional[List[str]] = Field(None, description="Top predictive features")


class CohortPredictionResponse(BaseModel):
    """Unsupervised student cohort and anomaly detection response."""
    hierarchicalTier: str = Field(..., description="Pedagogical progression tier name")
    isAnomaly: bool = Field(..., description="True if student trajectory is an erratic statistical outlier")
    dbscanCluster: int = Field(..., description="DBSCAN density cluster identifier (-1 indicates noise/outlier)")
    advisingActionPlan: str = Field(..., description="Prescriptive action plan for faculty counselors")


class HealthResponse(BaseModel):
    """Health check status response."""
    status: str
    service: str
    version: str
    academicModelLoaded: bool
    placementModelLoaded: bool
    clusteringModelLoaded: bool


# =====================================================================
# API Endpoints
# =====================================================================

@app.get("/", summary="Root Status", tags=["System"])
async def root():
    return {
        "service": "Student Success Platform - ML Microservice",
        "status": "online",
        "documentation": "/docs",
        "health": "/health",
        "benchmarks": "/models/benchmark",
    }


@app.get("/health", response_model=HealthResponse, summary="Microservice Health Check", tags=["System"])
async def health_check():
    """Returns runtime health status and model readiness inventory."""
    current_predictor = get_predictor()
    acad_ok = current_predictor.is_academic_ready
    plac_ok = current_predictor.is_placement_ready
    clust_ok = current_predictor.is_clustering_ready

    return HealthResponse(
        status="healthy" if (acad_ok and plac_ok) else "degraded",
        service="student-success-ml",
        version="1.0.0",
        academicModelLoaded=acad_ok,
        placementModelLoaded=plac_ok,
        clusteringModelLoaded=clust_ok,
    )


@app.post(
    "/predict/academic",
    response_model=AcademicPredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict Next-Semester CGPA",
    tags=["Predictions"],
)
async def predict_academic(request: StudentFeatureRequest):
    """Forecast next-semester CGPA based on academic, attendance, and assessment metrics."""
    try:
        current_predictor = get_predictor()
        payload = request.model_dump(by_alias=False)
        result = current_predictor.predict_academic(payload)
        return AcademicPredictionResponse(**result)
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(ve))
    except Exception as ex:
        logger.exception("Inference error in academic prediction: %s", ex)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(ex))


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
    """Retrieve complete comparative benchmarks across Regression, Classification, and Clustering."""
    current_predictor = get_predictor()
    if current_predictor.benchmarks_data:
        return current_predictor.benchmarks_data
    return {
        "status": "No benchmarks loaded",
        "note": "Execute python src/train.py to generate comparative benchmarks.",
    }
