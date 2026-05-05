import os
import json
import httpx
import logging

class ResponseGenerator:
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY", "your_groq_key")
        self.api_url = "https://api.groq.com/openai/v1/chat/completions"
        
        # Load fallback treatments
        treatments_path = os.path.join(os.path.dirname(__file__), "treatments.json")
        if os.path.exists(treatments_path):
            with open(treatments_path, 'r', encoding='utf-8') as f:
                self.treatments = json.load(f)
        else:
            self.treatments = {}

    async def generate_response(self, top_predictions: list, language: str) -> str:
        if not top_predictions:
            return "Sorry, we couldn't analyze the image. Please try again."

        primary = top_predictions[0]
        lang_code = language if language in ["hi", "gu", "mr", "en"] else "en"
        
        # Prepare prompt
        predictions_summary = ", ".join([f"{p['label_en']} ({p['confidence']*100:.1f}%)" for p in top_predictions])
        
        system_prompt = f"""You are Fasal Doctor, an AI agricultural expert. Respond in {language}. 
Be simple, warm, and practical. Farmer has uploaded a photo of their crop.
Top predictions: {predictions_summary}. Give:
1) Most likely disease name in simple words
2) Immediate action (today)
3) Treatment (specific product available in India)
4) Prevention for next season.
Keep total response under 300 words."""

        try:
            async with httpx.AsyncClient() as client:
                headers = {
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                }
                payload = {
                    "model": "llama3-70b-8192",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": "Please provide diagnosis and treatment plan based on the predictions."}
                    ],
                    "max_tokens": 500,
                    "temperature": 0.7
                }
                
                response = await client.post(self.api_url, json=payload, headers=headers, timeout=10.0)
                
                if response.status_code == 200:
                    data = response.json()
                    nlp_text = data['choices'][0]['message']['content']
                    return f"{nlp_text}\n\nReply PHOTO to send another crop photo."
        except Exception as e:
            logging.error(f"Groq API failed: {e}")
            
        # Fallback to template
        return self._generate_fallback(primary, lang_code)

    def _generate_fallback(self, prediction: dict, lang_code: str) -> str:
        # Map label_en to treatments key
        label_en = prediction["label_en"]
        key = label_en.replace(" ", "_") # e.g., Tomato Early Blight -> Tomato_Early_Blight
        
        # Find closest key in treatments
        matched_key = None
        for k in self.treatments.keys():
            if k.lower() in key.lower() or key.lower() in k.lower():
                matched_key = k
                break
                
        if matched_key and matched_key in self.treatments:
            t = self.treatments[matched_key]
            details = t.get(lang_code, t.get("en", {}))
            
            # Build response
            disease_name = prediction.get(f"label_{lang_code}", label_en)
            
            if lang_code == "hi":
                resp = f"संभावित रोग: {disease_name}\n\n" \
                       f"त्वरित कार्रवाई: {details.get('immediate_action', '')}\n" \
                       f"उपचार: {details.get('treatment', '')}\n" \
                       f"बचाव: {details.get('prevention', '')}"
            elif lang_code == "gu":
                resp = f"સંભવિત રોગ: {disease_name}\n\n" \
                       f"તાત્કાલિક પગલાં: {details.get('immediate_action', '')}\n" \
                       f"સારવાર: {details.get('treatment', '')}\n" \
                       f"નિવારણ: {details.get('prevention', '')}"
            elif lang_code == "mr":
                resp = f"संभाव्य रोग: {disease_name}\n\n" \
                       f"त्वरित कारवाई: {details.get('immediate_action', '')}\n" \
                       f"उपचार: {details.get('treatment', '')}\n" \
                       f"प्रतिबंध: {details.get('prevention', '')}"
            else:
                resp = f"Likely Disease: {disease_name}\n\n" \
                       f"Immediate Action: {details.get('immediate_action', '')}\n" \
                       f"Treatment: {details.get('treatment', '')}\n" \
                       f"Prevention: {details.get('prevention', '')}"
                       
            return f"{resp}\n\nReply PHOTO to send another crop photo."
            
        return f"Disease: {prediction.get(f'label_{lang_code}', label_en)}\nConfidence: {prediction['confidence']*100:.1f}%\n\nPlease contact a local agronomist for exact treatment.\n\nReply PHOTO to send another crop photo."
