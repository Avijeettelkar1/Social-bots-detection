# 🛡️ Social Bot Detector — Deep Learning

> Detect automated bot accounts on social platforms using a **CNN + LightGBM ensemble** trained on TF-IDF tweet features and account metadata.

![Python](https://img.shields.io/badge/Python-3.10%2B-blue?style=flat-square&logo=python)
![PyTorch](https://img.shields.io/badge/PyTorch-2.x-ee4c2c?style=flat-square&logo=pytorch)
![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square&logo=fastapi)
![LightGBM](https://img.shields.io/badge/LightGBM-4.x-brightgreen?style=flat-square)

---

## Overview

This project builds an end-to-end social bot detection pipeline:

- **Preprocessed** a labeled dataset of bot and real-user accounts using NLP text cleaning (lowercasing, URL normalization, noise removal) and **TF-IDF vectorization**, converting raw tweet text and account metadata into numerical feature vectors.
- **Trained and compared four models** — Logistic Regression (baseline), Decision Tree, CNN, and LightGBM — evaluating each on **F1-score for the minority bot class** rather than accuracy, to avoid misleading results on the imbalanced dataset.
- **Built a CNN + LightGBM ensemble** by combining their predictions via soft-voting, achieving a better precision-recall balance on the bot class than either model alone and outperforming the logistic regression baseline on F1-score.
- **Showcased** the full pipeline in a **React web app** with live inference, model metrics dashboard, and an interactive account analyzer.

---

## Pipeline

```
Raw Tweets → NLP Cleaning → TF-IDF (500d) + Meta Features (17d)
                                          ↓
                                   Vector (517d)
                                  /             \
                               CNN           LightGBM
                                  \             /
                               Soft-Vote Ensemble
                                          ↓
                                   Bot / Human
```

### Feature Engineering

| Feature Group | Details |
|---|---|
| **TF-IDF text** | 500 unigram + bigram features, sublinear TF scaling, min_df=2 |
| **Account stats** | followers, following, total posts, likes, listed count |
| **Derived features** | followers/friends ratio, statuses/day, bio length, URL density |
| **Profile flags** | verified, has_profile_image, has_url, default_profile, geo_enabled |

### Models Compared

| Model | Role | F1 (bot class) |
|---|---|---|
| Logistic Regression | Baseline | — |
| Decision Tree | Interpretable | — |
| **1D-CNN** | Deep learning | — |
| **LightGBM** | Gradient boosting | — |
| **Ensemble** | CNN + LightGBM soft-vote | ⭐ Best |

> F1-score is used as the primary metric — accuracy is misleading on imbalanced datasets.

---

## Project Structure

```
social-bot-detector/
├── backend/
│   ├── api/
│   │   └── main.py              # FastAPI: /predict /results /examples /health
│   ├── data/
│   │   └── generate_dataset.py  # Synthetic labeled dataset generator
│   ├── model/
│   │   ├── features.py          # NLP cleaning, TF-IDF, feature pipeline
│   │   ├── cnn_model.py         # 1D-CNN architecture (PyTorch)
│   │   ├── train.py             # Full training + evaluation pipeline
│   │   └── predictor.py        # Inference: loads all models, runs ensemble
│   ├── saved_model/             # Trained weights + TF-IDF + scaler (auto-generated)
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Header.jsx
│       │   ├── HeroSection.jsx
│       │   ├── AccountForm.jsx       # Input form with quick examples
│       │   ├── PredictionResult.jsx  # Animated verdict + score breakdown
│       │   ├── MetricsPanel.jsx      # Charts, confusion matrix, model comparison
│       │   └── AboutSection.jsx     # Pipeline explainer
│       └── App.jsx
├── train_model.bat      # Windows: run training
├── start_backend.bat    # Windows: start FastAPI server
└── start_frontend.bat   # Windows: start React dev server
```

---

## Getting Started

### Prerequisites

- Python 3.10+ (3.14 supported)
- Node.js 18+

### 1. Install Python dependencies

```bash
cd backend
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install lightgbm scikit-learn pandas fastapi uvicorn joblib
```

### 2. Train the models

```bash
# From the backend/ directory
python model/train.py
```

This will:
1. Generate a 4,000-sample synthetic labeled dataset
2. Build the TF-IDF + numerical feature pipeline
3. Train all four models and print F1/precision/recall for each
4. Save weights and the feature pipeline to `backend/saved_model/`

### 3. Start the backend

```bash
# From the backend/ directory
python -m uvicorn api.main:app --reload --port 8000
```

API available at `http://localhost:8000`  
Swagger docs at `http://localhost:8000/docs`

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

> **Windows shortcut:** Double-click `train_model.bat`, `start_backend.bat`, `start_frontend.bat`

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Liveness check + model status |
| `POST` | `/predict` | Analyze an account → bot probability |
| `GET` | `/results` | Return saved training metrics (all models) |
| `GET` | `/examples` | Pre-built bot/human example accounts |

### Example `/predict` request

```json
POST /predict
{
  "screen_name": "free4follow999",
  "description": "Get free followers DM me",
  "followers_count": 250,
  "friends_count": 48000,
  "statuses_count": 35000,
  "account_age_days": 90,
  "tweet_text": "Click here to win a prize http://scam.com follow me follow you"
}
```

### Response

```json
{
  "is_bot": true,
  "label": "Bot",
  "bot_probability": 0.98,
  "cnn_probability": 0.97,
  "xgboost_probability": 0.99,
  "confidence": 0.96
}
```

---

## CNN Architecture

```
Input (517d)
  └─ Unsqueeze → (batch, 1, 517)
       └─ Conv1d(1→64, k=5) + BN + ReLU
            └─ Conv1d(64→128, k=3) + BN + ReLU
                 └─ Conv1d(128→64, k=3) + BN + ReLU
                      └─ AdaptiveAvgPool1d(32) → flatten (2048d)
                           └─ FC(2048→256) + Dropout(0.4)
                                └─ FC(256→64) + Dropout(0.4)
                                     └─ FC(64→1) → sigmoid → bot probability
```

Loss: `BCEWithLogitsLoss` with `pos_weight` to handle class imbalance  
Optimizer: `AdamW` with cosine annealing LR schedule

---

## Tech Stack

| Layer | Technology |
|---|---|
| Deep learning model | PyTorch (1D-CNN) |
| Gradient boosting | LightGBM |
| Classical ML | scikit-learn (Logistic Regression, Decision Tree) |
| NLP / features | scikit-learn TF-IDF, custom feature engineering |
| Backend API | FastAPI + Uvicorn |
| Frontend | React 18 + Vite |
| Animations | Framer Motion |
| Charts | Recharts |
| Styling | Tailwind CSS v4 |

---

## Screenshots

**Hero & Analyzer**  
Dark premium UI with an interactive account form and live inference.

**Prediction Result**  
Animated SVG ring gauge showing bot probability, with per-model score breakdown (CNN / LightGBM / Ensemble).

**Metrics Dashboard**  
F1/Precision/Recall comparison across all four models, confusion matrix, and radar chart.

---

## License

MIT
