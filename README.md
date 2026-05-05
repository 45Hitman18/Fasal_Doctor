# Fasal Doctor 🚜🌱

Fasal Doctor is a full-stack, AI-powered platform for crop disease diagnosis and management. It empowers farmers and agronomists with instant, location-aware crop advisory, disease detection from images, and actionable recommendations.

## Features
- 🌾 **Crop Disease Diagnosis:** Upload crop images for instant AI-based disease detection.
- 📊 **Advisory Hub:** Get best sowing periods, seasonal outlooks, and critical alerts for your region and crop.
- 🧑‍🌾 **Farmer Portal:** Simple drag-and-drop interface for farmers to diagnose and track crop health.
- 🧑‍🔬 **Expert Dashboard:** Manage cases, view history, and validate diagnoses.
- 🌦️ **Weather & Ecosystem Trends:** Integrated weather and ecosystem intelligence (no API keys included in repo).
- 🐳 **Dockerized:** Easy setup for backend (FastAPI), frontend (Next.js), Postgres, and Redis.

## Tech Stack
- **Frontend:** Next.js, React, Tailwind CSS
- **Backend:** FastAPI, SQLAlchemy, PostgreSQL, Redis
- **AI/ML:** ONNX, Python, Custom Training Scripts
- **Infra:** Docker Compose

## Project Structure
```
fasal-doctor/
├── backend/            # FastAPI backend (app, training, scripts)
├── frontend/           # Next.js frontend (farmer, dashboard, advisory)
├── docker-compose.yml  # Postgres & Redis services
└── README.md
```

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- Docker & Docker Compose

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
cp .env.example .env      # Add your API keys and secrets
python -m uvicorn app.main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Start Services (DB/Cache)
```bash
docker-compose up -d
```

## Deployment
- You can deploy the frontend on Vercel/Netlify and backend on any cloud supporting FastAPI.
- **Never commit `.env` or API keys to GitHub!**

## Contributing
Pull requests are welcome! For major changes, please open an issue first.

## License
[MIT](LICENSE)

---

> **Note:** This repository does NOT include any API keys, secrets, or sensitive data. Always keep your `.env` files private.
