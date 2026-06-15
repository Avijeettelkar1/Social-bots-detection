@echo off
cd /d "%~dp0backend"
echo Starting FastAPI backend on http://localhost:8000
echo If model not yet trained, run: python model/train.py
python -m uvicorn api.main:app --reload --port 8000
