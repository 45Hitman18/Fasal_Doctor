from fastapi import APIRouter, Depends
import os
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db, User, DiagnosisCase
from app.routes.auth import require_dashboard_user, require_admin

router = APIRouter(prefix="/api/settings", tags=["settings"])

@router.get("")
async def get_settings(db: AsyncSession = Depends(get_db), current_user: User = Depends(require_dashboard_user)):
    # Check API keys (boolean status only)
    groq_configured = bool(os.getenv("GROQ_API_KEY"))
    gemini_configured = bool(os.getenv("GEMINI_API_KEY"))
    weather_configured = True # We use Open-Meteo which is keyless, so always "configured"
    whatsapp_configured = bool(os.getenv("WHATSAPP_TOKEN"))

    # Get expert users
    result = await db.execute(select(User).where(User.role == "agronomist"))
    experts = result.scalars().all()
    
    expert_list = [
        {
            "name": e.name,
            "email": e.email,
            "role": e.role,
            "district": e.district,
            "cases_validated": e.cases_validated
        } for e in experts
    ]

    # Get district coverage from existing cases
    dist_result = await db.execute(select(DiagnosisCase.district).distinct())
    districts = [d[0] for d in dist_result.all() if d[0]]

    return {
        "api_keys": {
            "groq": groq_configured,
            "gemini": gemini_configured,
            "weather": weather_configured,
            "meta_whatsapp": whatsapp_configured
        },
        "whatsapp": {
            "phone_number_id": os.getenv("WHATSAPP_PHONE_NUMBER_ID", "Not Configured"),
            "configured": whatsapp_configured
        },
        "supported_languages": ["en", "hi", "gu", "mr"],
        "advisory_settings": {
            "weather_advisory_enabled": True,
            "ai_advisory_enabled": groq_configured or gemini_configured,
            "expert_escalation_enabled": True
        },
        "expert_users": expert_list,
        "district_coverage": districts
    }
