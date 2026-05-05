#!/bin/bash
echo "Building frontend..."
cd frontend && npm run build && cd ..
echo "Starting Fasal Doctor..."
cd backend
source venv/Scripts/activate
# python -m alembic upgrade head
# python seed.py
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
