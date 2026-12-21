
import logging
import json

from contextlib import closing
from pathlib import Path
from typing import Literal

from fastapi import (
    FastAPI,
    HTTPException,
    Request,
    Query,
)

from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from pydantic import BaseModel, Field, ConfigDict

from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware


# ==========================================
# SECURITY MODULE
# ==========================================

from backend.security import (
    APP_ENV,
    ALLOWED_ORIGINS,
    limiter,
    security_middleware,
)


# ==========================================
# MACHINE LEARNING
# ==========================================

from backend.ml.predict import predict_cost


# ==========================================
# LANGGRAPH HEALTHCARE AGENT
# ==========================================

from backend.agent.graph import run_agent
from backend.agent.schemas import ChatRequest


# ==========================================
# OPTIMIZATION ENGINE
# ==========================================

from backend.optimizer.schemas import OptimizationRequest
from backend.optimizer.engine import optimize_healthcare


# ==========================================
# DATABASE AND SERVICES
# ==========================================

from backend.database import get_connection

from backend.services.hospital_service import (
    find_hospitals,
    get_cities,
    get_treatments,
    get_specialties,
    get_schemes,
)


# ==========================================
# LOGGING CONFIGURATION
# ==========================================

logging.basicConfig(
    level=logging.INFO,
    format=(
        "%(asctime)s | "
        "%(levelname)s | "
        "%(name)s | "
        "%(message)s"
    ),
)

logger = logging.getLogger("aarogyapath.api")


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="AarogyaPath AI",
    description=(
        "Intelligent Healthcare Navigation "
        "and Cost Optimization"
    ),
    version="1.0.0",

    docs_url=(
        "/docs"
        if APP_ENV == "development"
        else None
    ),

    redoc_url=(
        "/redoc"
        if APP_ENV == "development"
        else None
    ),

    openapi_url=(
        "/openapi.json"
        if APP_ENV == "development"
        else None
    ),
)


# ==========================================
# RATE LIMITING CONFIGURATION
# ==========================================

app.state.limiter = limiter

app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)

app.add_middleware(SlowAPIMiddleware)


# ==========================================
# SECURITY MIDDLEWARE
# ==========================================

app.middleware("http")(security_middleware)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=ALLOWED_ORIGINS,

    allow_credentials=False,

    allow_methods=[
        "GET",
        "POST",
        "OPTIONS",
    ],

    allow_headers=[
        "Content-Type",
        "Authorization",
    ],

    expose_headers=[
        "X-Request-ID",
        "X-Process-Time-MS",
        "Retry-After",
    ],
)


# ==========================================
# SAFE VALIDATION ERROR HANDLER
# ==========================================

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):

    errors = []

    for error in exc.errors():

        errors.append({
            "field": ".".join(
                str(item)
                for item in error.get("loc", [])
            ),
            "type": error.get("type", "invalid"),
        })

    return JSONResponse(
        status_code=422,
        content={
            "detail": (
                "Invalid request. Please check "
                "the provided input."
            ),
            "errors": errors,
        },
    )


# ==========================================
# REQUEST SCHEMA
# ==========================================

class CostRequest(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    city: str = Field(
        min_length=1,
        max_length=100,
    )

    hospital_category: Literal[
        "government",
        "private",
        "trust",
    ]

    treatment: str = Field(
        min_length=1,
        max_length=150,
    )

    room_category: Literal[
        "general",
        "semi_private",
        "private",
    ]

    stay_days: int = Field(
        ge=0,
        le=365,
        strict=True,
    )


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
@limiter.limit("60/minute")
def home(request: Request):

    return {
        "message": "AarogyaPath AI API is running",
        "version": "1.0.0",
        "source_type": "synthetic",
    }


# ==========================================
# APPLICATION HEALTH CHECK
# ==========================================

@app.get("/health")
@limiter.limit("60/minute")
def health(request: Request):

    return {
        "status": "healthy",
        "service": "AarogyaPath AI",
        "version": "1.0.0",
    }


# ==========================================
# DATABASE READINESS CHECK
# ==========================================

@app.get("/ready")
@limiter.limit("30/minute")
def readiness(request: Request):

    try:

        with closing(get_connection()) as conn:

            with conn.cursor() as cursor:

                cursor.execute("SELECT 1")
                cursor.fetchone()

        return {
            "status": "ready",
            "database": "connected",
        }

    except Exception:

        logger.warning(
            "Database readiness check failed"
        )

        return JSONResponse(
            status_code=503,
            content={
                "status": "not_ready",
                "database": "unavailable",
            },
        )


# ==========================================
# ML COST PREDICTION
# ==========================================

@app.post("/predict-cost")
@limiter.limit("30/minute")
def medical_cost(
    request: Request,
    payload: CostRequest,
):

    try:

        return predict_cost(
            **payload.model_dump()
        )

    except ValueError:

        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported cost prediction parameters. "
                "Check the city, treatment, hospital "
                "category and room category."
            ),
        )

    except Exception:

        logger.error(
            "Cost prediction failed"
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "Cost prediction is temporarily "
                "unavailable. Please try again."
            ),
        )


# ==========================================
# LANGGRAPH HEALTHCARE AGENT
# ==========================================

@app.post("/chat")
@limiter.limit("10/minute")
def chat(
    request: Request,
    payload: ChatRequest,
):

    try:

        result = run_agent(
            query=payload.query,

            history=[
                message.model_dump()
                for message in payload.history
            ],
        )

        return {
            "status": result.get("status"),

            "intent": result.get("intent"),

            "emergency": result.get(
                "emergency",
                False,
            ),

            "requirements": result.get(
                "requirements",
                {},
            ),

            "response": result.get(
                "response",
                "",
            ),

            "recommendations": result.get(
                "recommendations",
                [],
            ),

            "predictions": result.get(
                "predictions",
                [],
            ),

            "assumptions": result.get(
                "assumptions",
                [],
            ),

            "source_type": "synthetic",
        }

    except Exception:

        # Do not log user queries or medical information.

        logger.error(
            "Healthcare agent request failed"
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "Healthcare assistant is temporarily "
                "unavailable. Please try again. "
                "For a medical emergency, seek immediate "
                "medical help or call 112 in India."
            ),
        )


# ==========================================
# SUPPORTED CITIES
# ==========================================

@app.get("/cities")
@limiter.limit("60/minute")
def cities(request: Request):

    return {
        "cities": get_cities()
    }


# ==========================================
# TREATMENT CATALOG
# ==========================================

@app.get("/treatments")
@limiter.limit("60/minute")
def treatments(request: Request):

    return {
        "treatments": get_treatments()
    }


# ==========================================
# SPECIALTIES
# ==========================================

@app.get("/specialties")
@limiter.limit("60/minute")
def specialties(request: Request):

    return {
        "specialties": get_specialties()
    }


# ==========================================
# GOVERNMENT SCHEMES
# ==========================================

@app.get("/schemes")
@limiter.limit("60/minute")
def schemes(request: Request):

    return {
        "schemes": get_schemes()
    }


# ==========================================
# WHAT-IF OPTIMIZATION ENGINE
# ==========================================

@app.post("/optimize")
@limiter.limit("20/minute")
def optimize(
    request: Request,
    payload: OptimizationRequest,
):

    try:

        return optimize_healthcare(payload)

    except ValueError:

        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid or unsupported optimization "
                "parameters. Please check your "
                "healthcare preferences."
            ),
        )

    except Exception:

        logger.error(
            "Optimization engine request failed"
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "Optimization engine is temporarily "
                "unavailable. Please try again."
            ),
        )


# ==========================================
# HOSPITAL DISCOVERY
# ==========================================

@app.get("/hospitals")
@limiter.limit("60/minute")
def hospitals(

    request: Request,

    city: str = Query(
        min_length=1,
        max_length=100,
    ),

    specialty: str | None = Query(
        default=None,
        max_length=100,
    ),

    category: Literal[
        "all",
        "government",
        "private",
        "trust",
    ] | None = None,

):

    city = city.strip()

    if not city:

        raise HTTPException(
            status_code=400,
            detail="Please provide a valid city.",
        )

    if category == "all":
        category = None

    if specialty:

        specialty = specialty.strip()

        if specialty.lower() == "all":
            specialty = None

    return {

        "hospitals": find_hospitals(
            city=city,
            specialty=specialty,
            hospital_category=category,
        ),

        "source_type": "synthetic",
    }


# ==========================================
# ADMIN ANALYTICS
# Public synthetic demonstration endpoint
# ==========================================

@app.get("/analytics")
@limiter.limit("30/minute")
def analytics(request: Request):

    try:

        with closing(get_connection()) as conn:

            with conn.cursor() as cursor:

                # DATABASE STATISTICS

                cursor.execute("""
                    SELECT

                        (SELECT COUNT(*) FROM hospitals)
                            AS hospitals,

                        (SELECT COUNT(*) FROM treatments)
                            AS treatments,

                        (SELECT COUNT(*) FROM diagnostics)
                            AS diagnostics,

                        (SELECT COUNT(*) FROM hospital_pricing)
                            AS pricing_records,

                        (SELECT COUNT(DISTINCT city)
                            FROM hospitals)
                            AS cities,

                        (SELECT COUNT(*) FROM schemes)
                            AS schemes
                """)

                stats = dict(cursor.fetchone())

                # CITY DISTRIBUTION

                cursor.execute("""
                    SELECT city, COUNT(*) AS count
                    FROM hospitals
                    GROUP BY city
                    ORDER BY city
                """)

                city_distribution = cursor.fetchall()

                # HOSPITAL CATEGORY DISTRIBUTION

                cursor.execute("""
                    SELECT category, COUNT(*) AS count
                    FROM hospitals
                    GROUP BY category
                    ORDER BY category
                """)

                category_distribution = cursor.fetchall()

                # AVERAGE TREATMENT COSTS

                cursor.execute("""
                    SELECT
                        treatment,
                        ROUND(AVG(medical_total))::integer
                            AS average_cost
                    FROM care_options
                    GROUP BY treatment
                    ORDER BY average_cost DESC
                    LIMIT 10
                """)

                treatment_costs = cursor.fetchall()

    except Exception:

        logger.error(
            "Analytics database query failed"
        )

        raise HTTPException(
            status_code=503,
            detail="Analytics is temporarily unavailable.",
        )

    # ==========================================
    # LOAD MACHINE LEARNING METRICS
    # ==========================================

    metrics_path = (
        Path(__file__).resolve().parent
        / "ml"
        / "metrics.json"
    )

    metrics = {}

    try:

        if metrics_path.exists():

            with open(
                metrics_path,
                encoding="utf-8",
            ) as file:

                metrics = json.load(file)

    except (OSError, ValueError):

        logger.warning(
            "Machine learning metrics unavailable"
        )

    return {

        "stats": stats,

        "city_distribution": city_distribution,

        "category_distribution": category_distribution,

        "treatment_costs": treatment_costs,

        "model_metrics": metrics,

        "source_type": "synthetic",
    }
