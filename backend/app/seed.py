import asyncio
import random
import uuid
import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import AsyncSessionLocal, DiagnosisCase, Base, engine

# Seed variables
districts = ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Anand", "Kheda", "Mehsana"]
crops = ["tomato", "wheat", "rice", "cotton", "groundnut", "sugarcane"]
diseases = [
    "Tomato___Early_blight", "Tomato___Late_blight", "Tomato___healthy",
    "Potato___Early_blight", "Potato___Late_blight", "Potato___healthy",
    "Wheat___Leaf_rust", "Wheat___healthy",
    "Corn___Northern_Leaf_Blight", "Corn___healthy"
]
statuses = ["pending", "validated", "flagged"]
severities = ["low", "medium", "high"]
languages = ["en", "hi", "gu", "mr"]

async def seed_database():
    # Create tables if they don't exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        print("Seeding 50 realistic diagnosis cases...")
        
        for _ in range(50):
            phone = f"+919{random.randint(100000000, 999999999)}"
            disease = random.choice(diseases)
            crop = random.choice(crops)
            district = random.choice(districts)
            status = random.choice(statuses)
            severity = random.choice(severities)
            lang = random.choice(languages)
            confidence = round(random.uniform(0.65, 0.98), 2)
            
            # Random timestamp over last 30 days
            days_ago = random.randint(0, 30)
            created_time = datetime.datetime.utcnow() - datetime.timedelta(days=days_ago)

            case = DiagnosisCase(
                id=str(uuid.uuid4()),
                farmer_phone=phone,
                image_url=f"/static/uploads/sample_{random.randint(1, 20)}.jpg",
                raw_image_path=f"/static/uploads/sample_{random.randint(1, 20)}.jpg",
                top_prediction=disease,
                top_confidence=confidence,
                all_predictions=[
                    {"label": disease, "confidence": confidence},
                    {"label": "Healthy", "confidence": round(1.0 - confidence, 2)}
                ],
                status=status,
                severity=severity,
                crop_type=crop,
                district=district,
                farmer_language=lang,
                ai_response_text="Recommended application of protective fungicide according to schedule.",
                created_at=created_time,
                updated_at=created_time
            )
            
            session.add(case)
            
        await session.commit()
        print("Seeding complete!")

if __name__ == "__main__":
    asyncio.run(seed_database())
