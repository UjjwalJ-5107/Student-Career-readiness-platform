"""FastAPI Microservice for Student Success Platform Predictions.

Production-ready REST API serving Academic and Placement Predictions.
"""

from contextlib import asynccontextmanager
import logging
from typing import Optional
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict

from src.predict import StudentSuccessPredictor

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("ml_service.app")

# Global predictor instance
predictor: Optional[StudentSuccessPredictor] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle manager: loads models on startup."""
    global predictor
    logger.info("Initializing Student Success Platform ML Microservice...")
    predictor = StudentSuccessPredictor()
    app.state.predictor = predictor
    logger.info(
        "ML Microservice ready. Academic Model: %s | Placement Model: %s",
        "LOADED" if predictor.is_academic_ready else "UNLOADED (Fallback Mode)",
        "LOADED" if predictor.is_placement_ready else "UNLOADED (Fallback Mode)",
    )
    yield
    logger.info("Shutting down ML Microservice.")


app = FastAPI(
    title="Student Success Platform - ML Microservice",
    description=(
        "Production ML microservice providing next-semester CGPA forecasting "
        "and career placement readiness scoring with leakage-free scikit-learn pipelines."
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


# =====================================================================
# Request & Response Schemas
# =====================================================================

class StudentFeatureRequest(BaseModel):
    """Payload representing student performance indicators.

    Accepts both camelCase (Java Spring Boot DTOs) and snake_case keys.
    """
    model_config = ConfigDict(populate_by_name=True)

    previousCgpa: float = Field(
        ...,
        alias="previous_cgpa",
        ge=0.0,
        le=10.0,
        description="Previous cumulative grade point average (0.0 - 10.0)",
        examples=[7.8],
    )
    attendancePct: float = Field(
        ...,
        alias="attendance_pct",
        ge=0.0,
        le=100.0,
        description="Semester attendance percentage (0.0 - 100.0)",
        examples=[85.5],
    )
    internalAvg: float = Field(
        ...,
        alias="internal_avg",
        ge=0.0,
        le=100.0,
        description="Internal assessment average score (0.0 - 100.0)",
        examples=[76.0],
    )
    dsaScore: float = Field(
        ...,
        alias="dsa_score",
        ge=0.0,
        le=100.0,
        description="Data Structures & Algorithms assessment score (0.0 - 100.0)",
        examples=[82.0],
    )
    dbmsScore: float = Field(
        ...,
        alias="dbms_score",
        ge=0.0,
        le=100.0,
        description="Database Management Systems assessment score (0.0 - 100.0)",
        examples=[78.5],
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
        description="Accumulated internship and industrial training months",
        examples=[2],
    )


class AcademicPredictionResponse(BaseModel):
    """Academic performance prediction response adhering to Spring Boot contract."""
    prediction: float = Field(..., description="Predicted next-semester CGPA (0.0 - 10.0)")
    modelVersion: str = Field(..., description="Version identifier of the deployed model")
    confidenceNote: str = Field(..., description="Interpretability and confidence explanation")
    featureAttributions: Optional[dict[str, float]] = Field(None, description="Feature contribution attributions")
    topPositiveDriver: Optional[str] = Field(None, description="Primary positive performance driver")
    topNegativeDriver: Optional[str] = Field(None, description="Primary drag on predicted performance")


class PlacementPredictionResponse(BaseModel):
    """Placement readiness prediction response adhering to Spring Boot contract."""
    prediction: float = Field(..., description="Placement readiness index (0.0 - 100.0)")
    modelVersion: str = Field(..., description="Version identifier of the deployed model")
    confidenceNote: str = Field(..., description="Actionable advisory note")
    placementProbability: Optional[float] = Field(None, description="Calibrated clearance probability (0.0 - 1.0)")
    readinessCategory: Optional[str] = Field(None, description="Readiness tier classification")
    featureAttributions: Optional[dict[str, float]] = Field(None, description="Feature contribution attributions")
    topPositiveDriver: Optional[str] = Field(None, description="Primary readiness catalyst")
    topNegativeDriver: Optional[str] = Field(None, description="Primary weakness requiring remediation")


class HealthResponse(BaseModel):
    """Microservice health check status."""
    status: str
    service: str
    version: str
    academicModelLoaded: bool
    placementModelLoaded: bool


# =====================================================================
# API Endpoints
# =====================================================================

def get_predictor() -> StudentSuccessPredictor:
    """Retrieve or lazily initialize the singleton predictor."""
    global predictor
    if hasattr(app.state, "predictor") and app.state.predictor is not None:
        return app.state.predictor
    if predictor is None:
        predictor = StudentSuccessPredictor()
        app.state.predictor = predictor
    return predictor


@app.get("/", summary="Root status", tags=["System"])
async def root():
    return {
        "service": "Student Success Platform - ML Microservice",
        "status": "online",
        "docsUrl": "/docs",
        "healthUrl": "/health",
    }


@app.get("/health", response_model=HealthResponse, summary="Microservice health check", tags=["System"])
async def health_check():
    """Returns runtime health status and model availability."""
    current_predictor = get_predictor()
    acad_ready = current_predictor.is_academic_ready
    plac_ready = current_predictor.is_placement_ready

    return HealthResponse(
        status="healthy" if (acad_ready and plac_ready) else "degraded",
        service="student-success-ml",
        version="1.0.0",
        academicModelLoaded=acad_ready,
        placementModelLoaded=plac_ready,
    )


@app.post(
    "/predict/academic",
    response_model=AcademicPredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict Next-Semester CGPA",
    tags=["Predictions"],
)
async def predict_academic(request: StudentFeatureRequest):
    """Predict next-semester CGPA based on academic, attendance, and assessment metrics."""
    try:
        current_predictor = get_predictor()
        payload = request.model_dump(by_alias=False)
        result = current_predictor.predict_academic(payload)
        return AcademicPredictionResponse(**result)
    except ValueError as ve:
        logger.warning("Validation error during academic prediction: %s", ve)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(ve))
    except Exception as ex:
        logger.exception("Unexpected error during academic prediction: %s", ex)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference failed: {str(ex)}",
        )


@app.post(
    "/predict/placement",
    response_model=PlacementPredictionResponse,
    status_code=status.HTTP_200_OK,
    summary="Predict Placement Readiness",
    tags=["Predictions"],
)
async def predict_placement(request: StudentFeatureRequest):
    """Compute placement readiness index (0-100) and qualification probability."""
    try:
        current_predictor = get_predictor()
        payload = request.model_dump(by_alias=False)
        result = current_predictor.predict_placement(payload)
        return PlacementPredictionResponse(**result)
    except ValueError as ve:
        logger.warning("Validation error during placement prediction: %s", ve)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(ve))
    except Exception as ex:
        logger.exception("Unexpected error during placement prediction: %s", ex)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference failed: {str(ex)}",
        )


@app.get("/metadata", summary="Retrieve trained model performance metadata", tags=["System"])
async def get_model_metadata():
    """Returns training metrics, dataset summary, and model lineages."""
    current_predictor = get_predictor()
    return current_predictor.metadata


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=False)

