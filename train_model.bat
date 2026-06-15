@echo off
cd /d "%~dp0backend"
echo Training all models (Logistic Regression, Decision Tree, CNN, LightGBM, Ensemble)...
python model/train.py
echo Done. Now start the backend with start_backend.bat
pause
