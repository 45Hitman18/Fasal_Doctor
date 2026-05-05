from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

try:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY not set in .env")
    client = Groq(api_key=api_key)
    models = client.models.list()
    print("AVAILABLE MODELS:")
    for m in models.data:
        print(f"- {m.id}")
except Exception as e:
    print(f"ERROR: {e}")
