from fastapi import APIRouter, Query, HTTPException
import os
import json
import httpx
import logging

router = APIRouter(prefix="/api/advisory", tags=["advisory"])

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

@router.get("")
async def get_advisory(
    state: str = Query(..., description="State name"),
    district: str = Query(..., description="District name"),
    crop: str = Query(..., description="Crop type"),
    lang: str = Query("en", description="Language code (en, hi, gu)")
):
    lang_map = {"en": "English", "hi": "Hindi", "gu": "Gujarati"}
    target_lang = lang_map.get(lang, "English")
    
    system_prompt = f"""You are an expert agricultural scientist in India.
Provide location-based crop advisory based on the user's State, District, and Crop Type.
You MUST provide all textual descriptions and alerts in {target_lang}.
You MUST return the data strictly in JSON format with no other explanation or markdown wrapping.
The JSON MUST contain the following exact keys:
- "seasonal_trends": A string detailing the seasonal disease trends for this crop in this district/state.
- "best_sowing_period": A string detailing the absolute best sowing period with recommended temperature/conditions.
- "alerts": A list of 2-4 strings detailing recent alerts, weather warnings, pest warnings, or critical guidelines for this specific crop in this region.
Ensure the data is real, accurate, and specific to the location.
JSON Schema:
{{
  "seasonal_trends": "string",
  "best_sowing_period": "string",
  "alerts": ["string"]
}}
"""
    user_prompt = f"State: {state}\nDistrict: {district}\nCrop Type: {crop}"
    
    try:
        async with httpx.AsyncClient() as client:
            headers = {
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": "llama-3.3-70b-versatile",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "max_tokens": 1000,
                "temperature": 0.3,
                "response_format": { "type": "json_object" }
            }
            
            response = await client.post(GROQ_API_URL, json=payload, headers=headers, timeout=15.0)
            
            if response.status_code == 200:
                data = response.json()
                nlp_text = data['choices'][0]['message']['content']
                advisory_data = json.loads(nlp_text)
                return advisory_data
            else:
                logging.error(f"Groq API status {response.status_code}: {response.text}")
                raise HTTPException(status_code=500, detail="Failed to fetch real-time advisory data")
                
    except json.JSONDecodeError:
        logging.error(f"Failed to parse Groq JSON")
        raise HTTPException(status_code=500, detail="Internal error formatting advisory data")
    except Exception as e:
        logging.error(f"Groq API failed: {e}")
        raise HTTPException(status_code=500, detail=f"Groq API failed: {str(e)}")
@router.get("/weather")
async def get_weather_advisory(
    state: str = Query(..., description="State name"),
    district: str = Query(..., description="District name"),
    lang: str = Query("en", description="Language code (en, hi, gu)")
):
    # Mapping of some major districts to lat/long (simulating a geocoder)
    district_coords = {
        "Pune": (18.5204, 73.8567),
        "Nashik": (19.9975, 73.7898),
        "Nagpur": (21.1458, 79.0882),
        "Amritsar": (31.6340, 74.8723),
        "Ludhiana": (30.9010, 75.8573),
        "Lucknow": (26.8467, 80.9462),
        "Kanpur": (26.4499, 80.3319),
        "Ahmedabad": (23.0225, 72.5714),
        "Surat": (21.1702, 72.8311),
        "Bhopal": (23.2599, 77.4126),
        "Indore": (22.7196, 75.8577),
        "Bangalore": (12.9716, 77.5946),
        "Mysore": (12.2958, 76.6394),
        "Gwalior": (26.2124, 78.1772),
        "Rajkot": (22.3039, 70.8022),
        "Varanasi": (25.3176, 82.9739),
        "Patiala": (30.3398, 76.3869),
        "Bathinda": (30.2110, 74.9455),
        "Jalandhar": (31.3260, 75.5762),
        "Meerut": (28.9845, 77.7064),
        "Agra": (27.1767, 78.0081),
        "Satara": (17.6805, 73.9918),
        "Ahmednagar": (19.0948, 74.7480),
        "Rajkot": (22.3039, 70.8022),
        "Vadodara": (22.3072, 73.1812),
        "Junagadh": (21.5222, 70.4579),
        "Jabalpur": (23.1815, 79.9864),
        "Ujjain": (23.1760, 75.7885),
        "Belgaum": (15.8497, 74.4977),
        "Gulbarga": (17.3297, 76.8343),
        "Dharwad": (15.4589, 75.0078)
    }

    coords = district_coords.get(district, (20.5937, 78.9629)) # Fallback to center of India
    lat, lon = coords

    try:
        async with httpx.AsyncClient() as client:
            weather_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&hourly=temperature_2m,relative_humidity_2m,precipitation_probability&timezone=auto"
            response = await client.get(weather_url, timeout=10.0)
            if response.status_code != 200:
                raise HTTPException(status_code=500, detail="Failed to fetch weather data")
            data = response.json()
            current = data['current']
            hourly = data['hourly']

            temp = current['temperature_2m']
            humidity = current['relative_humidity_2m']
            wind = current['wind_speed_10m']
            precip = current['precipitation']

            # Disease Risk Logic
            risk_level = "Low"
            risk_reason = "Conditions are stable."
            if humidity > 85 and 15 < temp < 25:
                risk_level = "High"
                risk_reason = "High humidity and moderate temperatures increase fungal outbreak risk (e.g., Blight or Powdery Mildew)."
            elif humidity > 70:
                risk_level = "Moderate"
                risk_reason = "Elevated humidity may lead to moisture-related diseases."

            # Spray Recommendation
            can_spray = True
            spray_msg = "Conditions are suitable for spraying."
            if wind > 15:
                can_spray = False
                spray_msg = "Wind speed is too high (>15 km/h), risk of spray drift."
            elif precip > 0:
                can_spray = False
                spray_msg = "Currently raining. Avoid spraying."
            elif any(p > 40 for p in hourly['precipitation_probability'][:6]):
                can_spray = False
                spray_msg = "Rain expected within 6 hours. Postpone spraying."
            elif temp > 32:
                can_spray = False
                spray_msg = "Temperature too high (>32°C). Risk of leaf burn/evaporation."

            # Best time to spray (simulation based on hourly data)
            best_time = "Tomorrow 6:00 AM - 9:00 AM"

            # Compose advisory dict
            advisory_dict = {
                "risk_level": risk_level,
                "risk_reason": risk_reason,
                "can_spray": can_spray,
                "spray_recommendation": spray_msg,
                "best_time_to_spray": best_time
            }

            # If not English, translate advisory fields using Groq
            if lang != "en":
                lang_map = {"en": "English", "hi": "Hindi", "gu": "Gujarati"}
                target_lang = lang_map.get(lang, "English")
                system_prompt = f"""You are a professional agricultural translator. Translate the following weather advisory fields to {target_lang}. Return only the JSON object, do not change the keys or structure.
                """
                user_prompt = json.dumps(advisory_dict, ensure_ascii=False)
                groq_payload = {
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "max_tokens": 500,
                    "temperature": 0.2,
                    "response_format": { "type": "json_object" }
                }
                headers = {
                    "Authorization": f"Bearer {GROQ_API_KEY}",
                    "Content-Type": "application/json"
                }
                groq_response = await client.post(GROQ_API_URL, json=groq_payload, headers=headers, timeout=15.0)
                if groq_response.status_code == 200:
                    groq_data = groq_response.json()
                    nlp_text = groq_data['choices'][0]['message']['content']
                    advisory_dict = json.loads(nlp_text)
                else:
                    logging.error(f"Groq translation failed: {groq_response.status_code}: {groq_response.text}")
                    # fallback: keep English

            return {
                "location": {"state": state, "district": district},
                "current": {
                    "temp": temp,
                    "humidity": humidity,
                    "wind_speed": wind,
                    "precipitation": precip,
                    "unit": {"temp": "°C", "humidity": "%", "wind": "km/h"}
                },
                "forecast": {
                    "rain_prob": hourly['precipitation_probability'][:24],
                    "humidity": hourly['relative_humidity_2m'][:24],
                },
                "advisory": advisory_dict
            }
    except Exception as e:
        logging.error(f"Weather API failed: {e}")
        raise HTTPException(status_code=500, detail=f"Weather service failed: {str(e)}")
