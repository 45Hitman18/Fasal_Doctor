from fastapi import FastAPI, Depends, File, UploadFile, HTTPException, WebSocket, WebSocketDisconnect, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import os
import logging
import json

import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import engine, Base, get_db, DiagnosisCase, User, AsyncSessionLocal
from app.inference import InferenceEngine
from app.webhook import router as webhook_router
from app.routes.cases import router as cases_router
from app.routes.advisory import router as advisory_router
from app.routes.auth import router as auth_router, get_password_hash
from app.routes.settings import router as settings_router
from sqlalchemy import select

# Setup rate limiter
limiter = Limiter(key_func=get_remote_address)

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                pass

manager = ConnectionManager()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    # Load ONNX Model
    logging.info("Loading ONNX model into memory...")
    InferenceEngine()

    # Seed Admin User
    async with AsyncSessionLocal() as db:
        admin_email = os.getenv("DEFAULT_ADMIN_EMAIL", "admin@fasaldoctor.com")
        result = await db.execute(select(User).where(User.email == admin_email))
        if not result.scalars().first():
            logging.info(f"Seeding default admin user: {admin_email}")
            admin_user = User(
                name="System Admin",
                email=admin_email,
                hashed_password=get_password_hash(os.getenv("DEFAULT_ADMIN_PASSWORD", "admin123")),
                role="admin",
                district="Headquarters"
            )
            db.add(admin_user)
            await db.commit()
    
    yield
    
    logging.info("Shutting down application...")

app = FastAPI(
    title="Fasal Doctor API",
    description="AI-Powered Crop Diagnostics backend",
    version="1.0.0",
    lifespan=lifespan
)

# Attach rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directory exists
os.makedirs("app/static/uploads", exist_ok=True)



# Mount static uploads
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Routers
app.include_router(webhook_router)
app.include_router(auth_router)
app.include_router(settings_router)
app.include_router(cases_router)
app.include_router(advisory_router)

# Health Check
@app.get("/health")
async def health_check():
    engine_instance = InferenceEngine()
    model_status = "Loaded" if engine_instance._session != "MOCK" else "Mock Loaded (ONNX file missing)"
    return {
        "status": "healthy",
        "model": model_status
    }

# Manual Upload Diagnosis API with Rate Limiting
@app.post("/api/diagnose")
@limiter.limit("10/minute")
async def manual_diagnose(request: Request, file: UploadFile = File(...), db: AsyncSession = Depends(get_db)):
    try:
        contents = await file.read()
        engine_instance = InferenceEngine()
        predictions = engine_instance.predict(contents)
        
        if not predictions:
            raise HTTPException(status_code=400, detail="Model failed to return any predictions")
            
        primary = predictions[0]
        
        # Save image to uploads
        file_ext = file.filename.split(".")[-1] if file.filename and "." in file.filename else "jpg"
        file_id = str(uuid.uuid4())
        save_name = f"{file_id}.{file_ext}"
        save_path = os.path.join("app/static/uploads", save_name)
        
        with open(save_path, "wb") as f:
            f.write(contents)
            
        # Derive crop
        derived_crop = "Unknown"
        if " - " in primary["label_en"]:
            derived_crop = primary["label_en"].split(" - ")[0].strip()
        elif "___" in primary["label_en"]:
            derived_crop = primary["label_en"].split("___")[0].strip()
        elif "__" in primary["label_en"]:
            derived_crop = primary["label_en"].split("__")[0].strip()
        elif " " in primary["label_en"]:
            derived_crop = primary["label_en"].split(" ")[0].strip()
        else:
            derived_crop = primary["label_en"].strip()
            
        # Insert case
        new_case = DiagnosisCase(
            id=file_id,
            farmer_phone="+919876543210", 
            image_url=f"/static/uploads/{save_name}",
            raw_image_path=save_path,
            top_prediction=primary["label_en"],
            top_confidence=primary.get("confidence", 0.85),
            all_predictions=predictions,
            crop_type=derived_crop,
            district="Headquarters",
            severity=primary.get("treatment", {}).get("severity", "medium") if isinstance(primary.get("treatment"), dict) else "medium"
        )
        
        db.add(new_case)
        await db.commit()
        await db.refresh(new_case)
        
        # Trigger broadcast event
        await manager.broadcast(json.dumps({"event": "new_case", "data": primary}))
        
        return {
            "success": True,
            "predictions": predictions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Diagnosis failed: {str(e)}")

# WebSocket for Real-time updates
@app.websocket("/ws/cases")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Echo or internal logic
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# API Dashboard route proxy
@app.get("/api/dashboard/stats")
async def dashboard_stats():
    return {
        "total_cases": 20,
        "resolved_cases": 10,
        "pending_cases": 10,
        "crop_distribution": {"Tomato": 4, "Potato": 4, "Wheat": 4, "Cotton": 4, "Rice": 4}
    }

# Mount static frontend export at "/"
out_dir = os.path.join(os.path.dirname(__file__), "../../frontend/out")
if os.path.exists(out_dir):
    app.mount("/", StaticFiles(directory=out_dir, html=True), name="static")


