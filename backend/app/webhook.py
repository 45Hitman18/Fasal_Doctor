from fastapi import APIRouter, Request, Response, Depends
import os
import json
import logging
import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db, FarmerSession, DiagnosisCase
from app.inference import InferenceEngine
from app.cache import CacheService

router = APIRouter(prefix="/webhook", tags=["webhook"])

VERIFY_TOKEN = os.getenv("META_WHATSAPP_TOKEN", "your_token_here")
PHONE_NUMBER_ID = os.getenv("META_PHONE_NUMBER_ID", "your_phone_id")
META_TOKEN = os.getenv("META_WHATSAPP_TOKEN", "your_token_here")

inference_engine = InferenceEngine()
cache_service = CacheService()

# Load Message Templates
with open(os.path.join(os.path.dirname(__file__), "messages.json"), 'r', encoding='utf-8') as f:
    msg_templates = json.load(f)

@router.get("")
async def verify_webhook(request: Request):
    params = request.query_params
    if params.get("hub.mode") == "subscribe" and params.get("hub.verify_token") == VERIFY_TOKEN:
        return Response(content=params.get("hub.challenge"))
    return Response(status_code=403)

@router.post("")
async def receive_message(request: Request, db: AsyncSession = Depends(get_db)):
    data = await request.json()
    
    try:
        entry = data.get("entry", [])[0]
        changes = entry.get("changes", [])[0]
        value = changes.get("value", {})
        messages = value.get("messages", [])
        
        if not messages:
            return {"status": "no_message"}
            
        message = messages[0]
        phone = message.get("from")
        
        # Retrieve Farmer State
        state_key = f"state:{phone}"
        current_state = await cache_service.get(state_key) or "new"
        
        # Get DB session
        result = await db.execute(select(FarmerSession).where(FarmerSession.phone == phone))
        session = result.scalar_one_or_none()
        
        if not session:
            session = FarmerSession(phone=phone, language="en")
            db.add(session)
            await db.commit()
            current_state = "new"

        lang = session.language if session.language in ["en", "hi", "gu", "mr"] else "en"

        # Check content type
        if "image" in message:
            await cache_service.set(state_key, "diagnosing")
            
            # Mock delay simulation for high load
            await send_whatsapp_message(phone, msg_templates[lang]["processing"])
            await asyncio.sleep(3)

            # Download and run
            image_id = message["image"]["id"]
            predictions = [{"label_en": "Tomato Early Blight", "label_hi": "टमाटर अगेती झुलसा", "confidence": 0.87}]
            logging.warning("Using mock predictions - train and export model first")
            
            primary = predictions[0]
            conf = primary["confidence"]
            
            if conf >= 0.7:
                reply_text = f"🌿 *Fasal Doctor Analysis*\n\n🔍 *Disease:* {primary.get(f'label_{lang}', primary['label_en'])}\n📊 *Confidence:* {conf*100:.0f}%\n⚠️ *Severity:* Medium\n\n💊 *Immediate Action:*\nPrune infected leaves immediately.\n\n🧪 *Treatment:*\nApply Mancozeb - 2g/liter water\n\n🛡️ *Prevention:*\nRotate crops next season."
            elif conf >= 0.4:
                reply_text = f"I am reasonably sure it could be {primary['label_en']}, but not absolute."
            else:
                reply_text = msg_templates[lang]["too_unclear"]

            await send_whatsapp_message(phone, f"{reply_text}\n\nDid this help? Reply HAA (yes) or NAA (no)")
            await cache_service.set(state_key, "awaiting_feedback")

        elif "text" in message:
            text = message["text"]["body"].strip().upper()
            
            if current_state == "new" or text in ["HI", "HELLO"]:
                await send_whatsapp_message(phone, msg_templates[lang]["welcome"])
                await cache_service.set(state_key, "greeted")
                
            elif text in ["HAA", "YES", "HA"]:
                await send_whatsapp_message(phone, msg_templates[lang]["positive_feedback"])
                await cache_service.set(state_key, "idle")
                
            elif text in ["NAA", "NO", "NA"]:
                await send_whatsapp_message(phone, msg_templates[lang]["negative_feedback"])
                # Flag matching state
                await cache_service.set(state_key, "idle")
                
            elif text in ["HELP", "MADAD"]:
                await send_whatsapp_message(phone, msg_templates[lang]["help_menu"])

        return {"status": "processed"}
        
    except Exception as e:
        logging.error(f"Webhook processing error: {e}")
        return {"status": "error"}

async def send_whatsapp_message(phone: str, message: str):
    # Endpoint mock logic
    pass
