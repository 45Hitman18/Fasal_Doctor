# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Run uvicorn
Write-Host "Starting backend services..."
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

Write-Host "Fasal Doctor is running at http://localhost:8000"
