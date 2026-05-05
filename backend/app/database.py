import os
import uuid
import datetime
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy import Column, String, Float, DateTime, Integer, Enum, JSON, Text, Boolean, func
import enum

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./fasaldoctor.db")

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
Base = declarative_base()

class StatusEnum(str, enum.Enum):
    pending = "pending"
    validated = "validated"
    flagged = "flagged"

class SeverityEnum(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"

class DiagnosisCase(Base):
    __tablename__ = "diagnosis_cases"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    farmer_phone = Column(String(20), index=True, nullable=False)
    image_url = Column(String(500), nullable=True)
    raw_image_path = Column(String(500), nullable=True)
    top_prediction = Column(String(100), nullable=False)
    top_confidence = Column(Float, nullable=False)
    all_predictions = Column(JSON, nullable=True)
    agronomist_correction = Column(String(100), nullable=True)
    status = Column(String(20), default="pending")
    severity = Column(String(20), default="medium")
    crop_type = Column(String(50), nullable=False)
    district = Column(String(100), nullable=True)
    farmer_language = Column(String(5), default="hi")
    ai_response_text = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

class FarmerSession(Base):
    __tablename__ = "farmer_sessions"
    
    phone = Column(String(20), primary_key=True)
    language = Column(String(5), default="en")
    last_interaction = Column(DateTime, default=datetime.datetime.utcnow)
    total_cases = Column(Integer, default=0)
    opt_in = Column(Boolean, default=True)

class User(Base):
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, nullable=False)
    hashed_password = Column(String(200), nullable=False)
    role = Column(String(20), default="agronomist") # admin, agronomist, field_officer
    district = Column(String(100), nullable=True)
    cases_validated = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
