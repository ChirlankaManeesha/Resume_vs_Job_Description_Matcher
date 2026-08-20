import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles

from app.config.settings import settings
from app.database.session import init_db
from app.embeddings.embedder import embedder
from app.api.routes import router as api_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("matcher.main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle events on startup and shutdown"""
    logger.info("Initializing Resume Matcher Backend...")
    # Initialize DB tables
    try:
        init_db()
        logger.info("Database tables verified/created.")
    except Exception as e:
        logger.warning(f"Database initialization notice: {e}")

    # Warm up Sentence Transformer model
    logger.info("Warming up Sentence Transformer Embedding Model...")
    embedder.load_model(settings.MODEL_NAME)
    logger.info("Application startup complete. Ready to serve requests!")
    
    yield
    logger.info("Shutting down Resume Matcher Backend.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Full-stack AI application comparing Resumes and Job Descriptions via NLP and Semantic Embeddings.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred while processing your request. Please try again."}
    )

# Include API Router
app.include_router(api_router, prefix="/api")

# Mount Static Frontend Distribution
base_dir = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
frontend_dist = os.path.join(base_dir, "frontend", "dist")

if os.path.exists(frontend_dist):
    # Mount assets folder
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    # Serve React SPA index.html for all other routes
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        file_path = os.path.join(frontend_dist, full_path)
        if full_path and os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
else:
    @app.get("/")
    def read_root():
        return {
            "message": "AI-Powered Resume–Job Description Matcher API is running",
            "docs": "/docs",
            "health": "/api/health"
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8081, reload=True)
