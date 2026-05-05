from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db, DiagnosisCase
import datetime

router = APIRouter(prefix="/api/cases", tags=["cases"])


def _extract_treatment_info(all_predictions):
    """Extract English treatment and immediate_action from all_predictions[0].treatment."""
    treatment_summary = None
    immediate_action = None
    try:
        if all_predictions and isinstance(all_predictions, list) and len(all_predictions) > 0:
            pred = all_predictions[0]
            treatment = pred.get("treatment") if isinstance(pred, dict) else None
            if treatment and isinstance(treatment, dict):
                en_data = treatment.get("en")
                if en_data and isinstance(en_data, dict):
                    treatment_summary = en_data.get("treatment")
                    immediate_action = en_data.get("immediate_action")
    except Exception:
        pass
    return treatment_summary, immediate_action


def _serialize_case(c):
    """Serialize a DiagnosisCase to a dict with derived fields."""
    derived_crop = c.crop_type
    if "___" in c.top_prediction:
        derived_crop = c.top_prediction.split("___")[0]
    elif "__" in c.top_prediction:
        derived_crop = c.top_prediction.split("__")[0]

    clean_pred = c.top_prediction.replace("___", " - ").replace("__", " - ").replace("_", " ")

    treatment_summary, immediate_action = _extract_treatment_info(c.all_predictions)

    return {
        "id": c.id,
        "farmer_phone": c.farmer_phone,
        "image_url": c.image_url,
        "top_prediction": clean_pred,
        "confidence": c.top_confidence if c.top_confidence is not None else 0.85,
        "status": c.status,
        "severity": c.severity,
        "crop_type": derived_crop,
        "district": c.district,
        "created_at": c.created_at.isoformat() if c.created_at else None,
        "treatment_summary": treatment_summary,
        "immediate_action": immediate_action,
    }


@router.post("")
async def create_case(case_data: dict, db: AsyncSession = Depends(get_db)):
    case = DiagnosisCase(
        farmer_phone=case_data.get("farmer_phone"),
        image_url=case_data.get("image_url"),
        top_prediction=case_data.get("top_prediction"),
        confidence=case_data.get("confidence"),
        district=case_data.get("district", "Unknown"),
        crop_type=case_data.get("crop_type", "Unknown")
    )
    db.add(case)
    await db.commit()
    await db.refresh(case)
    return case

@router.get("")
async def list_cases(
    crop: str = Query(None),
    disease: str = Query(None),
    district: str = Query(None),
    status: str = Query(None),
    farmer_phone: str = Query(None),
    db: AsyncSession = Depends(get_db)
):
    query = select(DiagnosisCase)
    
    if crop:
        query = query.where(DiagnosisCase.crop_type == crop)
    if disease:
        query = query.where(DiagnosisCase.top_prediction == disease)
    if district:
        query = query.where(DiagnosisCase.district == district)
    if status:
        query = query.where(DiagnosisCase.status == status)
    if farmer_phone:
        query = query.where(DiagnosisCase.farmer_phone == farmer_phone)
        
    query = query.order_by(DiagnosisCase.created_at.desc())
    result = await db.execute(query)
    cases = result.scalars().all()
    return [_serialize_case(c) for c in cases]

from app.routes.auth import require_dashboard_user

@router.get("/stats")
async def get_case_stats(db: AsyncSession = Depends(get_db), current_user=Depends(require_dashboard_user)):
    # Aggregate stats for dashboard
    total_cases = await db.execute(select(func.count(DiagnosisCase.id)))
    validated = await db.execute(select(func.count(DiagnosisCase.id)).where(DiagnosisCase.status == "validated"))
    pending = await db.execute(select(func.count(DiagnosisCase.id)).where(DiagnosisCase.status == "pending"))
    
    crop_dist = await db.execute(select(DiagnosisCase.crop_type, func.count(DiagnosisCase.id)).group_by(DiagnosisCase.crop_type))
    
    return {
        "total_cases": total_cases.scalar(),
        "validated_cases": validated.scalar(),
        "pending_cases": pending.scalar(),
        "crop_distribution": {row[0]: row[1] for row in crop_dist.all()}
    }

@router.get("/{case_id}")
async def get_case_detail(case_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DiagnosisCase).where(DiagnosisCase.id == case_id))
    c = result.scalar_one_or_none()
    if not c:
        raise HTTPException(status_code=404, detail="Case not found")
    return _serialize_case(c)

@router.patch("/{case_id}/validate")
async def validate_case(case_id: str, agronomist_correction: str = None, db: AsyncSession = Depends(get_db), current_user=Depends(require_dashboard_user)):
    result = await db.execute(select(DiagnosisCase).where(DiagnosisCase.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    case.status = "validated"
    if agronomist_correction:
        case.agronomist_correction = agronomist_correction
        
    # Increment cases_validated for the agronomist
    from app.database import User as DBUser
    res = await db.execute(select(DBUser).where(DBUser.id == current_user.id))
    db_user = res.scalar_one_or_none()
    if db_user:
        db_user.cases_validated += 1
        
    await db.commit()
    await db.refresh(case)
    return case

@router.patch("/{case_id}/flag")
async def flag_case(case_id: str, db: AsyncSession = Depends(get_db), current_user=Depends(require_dashboard_user)):
    result = await db.execute(select(DiagnosisCase).where(DiagnosisCase.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    case.status = "flagged"
    await db.commit()
    await db.refresh(case)
    return case

@router.patch("/{case_id}/request-expert")
async def request_expert(case_id: str, db: AsyncSession = Depends(get_db)):
    """Mark a case as needing expert review."""
    result = await db.execute(select(DiagnosisCase).where(DiagnosisCase.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    case.status = "needs_expert"
    await db.commit()
    await db.refresh(case)
    return _serialize_case(case)

