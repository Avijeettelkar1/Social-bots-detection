"""
FastAPI backend for social bot detection.
Endpoints:
  POST /predict          – analyse a single account
  GET  /results          – return saved training metrics
  GET  /health           – liveness check
"""

import os
import sys
import json
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Allow imports from parent
sys.path.insert(0, str(Path(__file__).parent.parent))
from model.predictor import predictor

app = FastAPI(title="Social Bot Detector", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = Path(__file__).parent.parent / "saved_model"


class AccountInput(BaseModel):
    screen_name: str = ""
    name: str = ""
    description: str = ""
    followers_count: int = 0
    friends_count: int = 0
    statuses_count: int = 0
    favourites_count: int = 0
    listed_count: int = 0
    account_age_days: int = 365
    verified: int = 0
    has_profile_image: int = 1
    has_url: int = 0
    default_profile: int = 0
    geo_enabled: int = 0
    tweet_text: str = ""


@app.on_event("startup")
async def startup():
    results_path = MODEL_DIR / "results.json"
    if results_path.exists():
        predictor.load()


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": predictor._loaded}


@app.post("/predict")
def predict(account: AccountInput):
    results_path = MODEL_DIR / "results.json"
    if not results_path.exists():
        raise HTTPException(
            status_code=503,
            detail="Model not trained yet. Run backend/model/train.py first.",
        )
    try:
        result = predictor.predict(account.dict())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/results")
def get_results():
    results_path = MODEL_DIR / "results.json"
    if not results_path.exists():
        raise HTTPException(status_code=404, detail="No training results found.")
    with open(results_path) as f:
        return json.load(f)


@app.get("/examples")
def get_examples():
    """Return example accounts for the frontend demo."""
    return {
        "bot_examples": [
            {
                "label": "Typical Spam Bot",
                "screen_name": "free4follow999",
                "name": "FreeFollowers",
                "description": "Get free followers DM me",
                "followers_count": 250,
                "friends_count": 48000,
                "statuses_count": 35000,
                "favourites_count": 10,
                "listed_count": 2,
                "account_age_days": 90,
                "verified": 0,
                "has_profile_image": 0,
                "has_url": 1,
                "default_profile": 1,
                "geo_enabled": 0,
                "tweet_text": "Click here to win a prize http://scam.com Follow me follow you get free followers DM me",
            },
            {
                "label": "Crypto Pump Bot",
                "screen_name": "cryptoalert7734",
                "name": "CryptoAlert",
                "description": "Crypto signals | DM for deals",
                "followers_count": 180,
                "friends_count": 12000,
                "statuses_count": 22000,
                "favourites_count": 0,
                "listed_count": 0,
                "account_age_days": 45,
                "verified": 0,
                "has_profile_image": 1,
                "has_url": 1,
                "default_profile": 1,
                "geo_enabled": 0,
                "tweet_text": "crypto investment 1000x returns http://pump.io buy now get 50 off bitcoin",
            },
        ],
        "human_examples": [
            {
                "label": "Regular User",
                "screen_name": "sarah_lee",
                "name": "Sarah Lee",
                "description": "Coffee lover | Software engineer | She/her",
                "followers_count": 780,
                "friends_count": 420,
                "statuses_count": 3200,
                "favourites_count": 15000,
                "listed_count": 12,
                "account_age_days": 2100,
                "verified": 0,
                "has_profile_image": 1,
                "has_url": 0,
                "default_profile": 0,
                "geo_enabled": 1,
                "tweet_text": "Just had the best coffee this morning feeling great finally finished that book I have been reading for months",
            },
            {
                "label": "Active Commenter",
                "screen_name": "mike_jones42",
                "name": "Mike Jones",
                "description": "Dad | Sports fan | Amateur cook",
                "followers_count": 1200,
                "friends_count": 900,
                "statuses_count": 5800,
                "favourites_count": 28000,
                "listed_count": 25,
                "account_age_days": 3300,
                "verified": 0,
                "has_profile_image": 1,
                "has_url": 1,
                "default_profile": 0,
                "geo_enabled": 1,
                "tweet_text": "Watching the game tonight anyone else excited traffic was terrible today took me an hour to get home happy birthday to my amazing sister",
            },
        ],
    }
