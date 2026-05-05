#!/bin/bash
echo "Activating Virtual Environment..."
source venv/Scripts/activate

# If migrations are required (Assuming lifespan creates schemas directly for easy dev)
# alembic upgrade head

echo "Starting Uvicorn Server..."
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

echo "Fasal Doctor is running at http://localhost:8000"
