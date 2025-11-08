"""
File: backend/app.py
Role: Main FastAPI application and HTTP API surface for inference.
"""

from fastapi import FastAPI, HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator
from typing import List, Optional, Dict, Any
from contextlib import asynccontextmanager
import logging
import time

from model.load_model import get_pipeline, get_model_info, health_check

# ============================================================
# LOGGING
# ============================================================
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


# ============================================================
# PYDANTIC MODELS
# ============================================================

class TextIn(BaseModel):
    text: str = Field(..., min_length=1, max_length=10000)

    @validator('text')
    def strip_text(cls, v):
        if not v.strip():
            raise ValueError("Text cannot be empty or whitespace.")
        return v.strip()


class BatchTextIn(BaseModel):
    texts: List[str] = Field(..., min_items=1, max_items=100)

    @validator('texts')
    def validate_texts(cls, texts):
        if not texts:
            raise ValueError("Texts list cannot be empty.")
        return [t.strip() for t in texts if isinstance(t, str) and t.strip()]


class SentimentResult(BaseModel):
    label: str
    score: float


class PredictionResponse(BaseModel):
    result: SentimentResult
    text_length: int
    processing_time_ms: float


class BatchPredictionResponse(BaseModel):
    results: List[SentimentResult]
    count: int
    processing_time_ms: float


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_info: Dict[str, Any]


# ✅ NEW MODEL FOR ROOT RESPONSE (fixed)
class RootEndpoints(BaseModel):
    health: str
    model_info: str
    predict: str
    batch_predict: str


class RootResponse(BaseModel):
    message: str
    version: str
    endpoints: RootEndpoints
    docs: str


# ============================================================
# APP SETUP
# ============================================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    logger.info("Starting up Human Sentiment Analyzer API...")
    try:
        pipeline = get_pipeline()
        logger.info("Model pipeline loaded successfully")
        if health_check():
            logger.info("Health check passed ✅")
    except Exception as e:
        logger.error(f"Startup failed: {e}")
        raise
    yield
    logger.info("Shutting down Human Sentiment Analyzer API...")

app = FastAPI(
    title="Human Sentiment Analyzer API",
    description="API for sentiment analysis using Hugging Face transformers",
    version="2.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True
)


# ============================================================
# EXCEPTION HANDLERS
# ============================================================
@app.exception_handler(ValueError)
async def value_error_handler(request, exc):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"error": "Validation Error", "detail": str(exc)}
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"error": "Internal Server Error", "detail": str(exc)}
    )


# ============================================================
# ROUTES
# ============================================================

@app.get("/", response_model=RootResponse)
def root():
    """Root endpoint with API information."""
    return RootResponse(
        message="Human Sentiment Analyzer API",
        version="2.0.0",
        endpoints={
            "health": "GET /health",
            "model_info": "GET /model/info",
            "predict": "POST /predict",
            "batch_predict": "POST /predict/batch"
        },
        docs="/docs"
    )


@app.get("/health", response_model=HealthResponse)
def health():
    """Health check."""
    try:
        ok = health_check()
        info = get_model_info()
        return HealthResponse(
            status="healthy" if ok else "unhealthy",
            model_loaded=info.get("is_loaded", False),
            model_info=info
        )
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(status_code=503, detail="Service unhealthy")


@app.get("/model/info", response_model=Dict[str, Any])
def model_info():
    """Return model details."""
    try:
        return get_model_info()
    except Exception as e:
        logger.error(f"Model info error: {e}")
        raise HTTPException(status_code=500, detail="Failed to get model info")


@app.post("/predict", response_model=PredictionResponse)
def predict(payload: TextIn):
    """Predict sentiment for one text."""
    start = time.time()
    try:
        pipe = get_pipeline()
        result = pipe(payload.text, top_k=1)
        res = result[0][0] if isinstance(result[0], list) else result[0]

        return PredictionResponse(
            result=SentimentResult(label=res["label"], score=float(res["score"])),
            text_length=len(payload.text),
            processing_time_ms=round((time.time() - start) * 1000, 2)
        )
    except Exception as e:
        logger.error(f"Prediction failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict/batch", response_model=BatchPredictionResponse)
def predict_batch(payload: BatchTextIn):
    """Predict sentiment for multiple texts."""
    start = time.time()
    try:
        pipe = get_pipeline()
        results = pipe(payload.texts, top_k=1)
        sentiments = []
        for item in results:
            res = item[0] if isinstance(item, list) and item else {}
            sentiments.append(SentimentResult(label=res.get("label", "UNKNOWN"), score=float(res.get("score", 0.0))))
        return BatchPredictionResponse(
            results=sentiments,
            count=len(sentiments),
            processing_time_ms=round((time.time() - start) * 1000, 2)
        )
    except Exception as e:
        logger.error(f"Batch prediction failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================
# ENTRY POINT
# ============================================================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
