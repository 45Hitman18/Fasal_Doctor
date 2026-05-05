import os
import httpx
from langdetect import detect
import logging

class TranslatorService:
    def __init__(self):
        self.gemini_api_key = os.getenv("GEMINI_API_KEY", "your_gemini_key")

    def detect_language(self, text: str) -> str:
        text_lower = text.lower()
        
        # Common greeting detection rules
        if any(word in text_lower for word in ["kem cho", "aapo", "tame"]):
            return "gu"
        if any(word in text_lower for word in ["kaise", "namaskar", "pranam", "kya"]):
            return "hi"
        if any(word in text_lower for word in ["hello", "hi", "good morning"]):
            return "en"
            
        try:
            detected = detect(text)
            # Map standard ISO codes to farmer languages
            if detected in ["hi", "ne", "mr", "bho"]:
                return "hi" if detected != "mr" else "mr"
            elif detected == "gu":
                return "gu"
            else:
                return "en"
        except Exception as e:
            logging.warning(f"Langdetect failed: {e}")
            return "en"

    async def translate_to_farmer(self, text: str, target_lang: str) -> str:
        if target_lang == "en":
            return text
            
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={self.gemini_api_key}"
            
            prompt = f"Translate the following agricultural advice into simple, easy to understand {target_lang}. Keep tone empathetic and supportive:\n\n{text}"
            
            payload = {
                "contents": [{
                    "parts": [{
                        "text": prompt
                    }]
                }]
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.post(url, json=payload, headers={"Content-Type": "application/json"}, timeout=10.0)
                
                if response.status_code == 200:
                    data = response.json()
                    translated_text = data['candidates'][0]['content']['parts'][0]['text']
                    return translated_text
        except Exception as e:
            logging.error(f"Gemini Translation failed: {e}")
            
        return text
