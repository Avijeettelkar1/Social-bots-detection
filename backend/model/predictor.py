"""
Loads all saved models and runs ensemble inference for the FastAPI backend.
"""

import os
import json
import numpy as np
import pandas as pd
import torch
import joblib

from model.features import FeaturePipeline
from model.cnn_model import BotDetectorCNN

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "saved_model")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")


class BotPredictor:
    def __init__(self):
        self.pipeline = None
        self.cnn = None
        self.gbm = None
        self.meta = None
        self._loaded = False

    def load(self):
        meta_path = os.path.join(MODEL_DIR, "meta.json")
        with open(meta_path) as f:
            self.meta = json.load(f)

        self.pipeline = FeaturePipeline(
            tfidf_max_features=self.meta["tfidf_max_features"],
            model_dir=MODEL_DIR,
        )
        self.pipeline.load()

        self.cnn = BotDetectorCNN(self.meta["input_dim"]).to(DEVICE)
        self.cnn.load_state_dict(
            torch.load(os.path.join(MODEL_DIR, "cnn_weights.pt"), map_location=DEVICE)
        )
        self.cnn.eval()

        self.gbm = joblib.load(os.path.join(MODEL_DIR, "xgboost.pkl"))
        self._loaded = True

    def predict(self, account: dict) -> dict:
        if not self._loaded:
            self.load()

        df = pd.DataFrame([account])
        X = self.pipeline.transform(df)

        xt = torch.tensor(X, dtype=torch.float32).to(DEVICE)
        with torch.no_grad():
            logit = self.cnn(xt).squeeze().item()
        cnn_prob = float(1 / (1 + np.exp(-logit)))

        gbm_prob = float(self.gbm.predict_proba(X)[0, 1])

        ensemble_prob = 0.5 * cnn_prob + 0.5 * gbm_prob
        is_bot = ensemble_prob > 0.5

        return {
            "is_bot": bool(is_bot),
            "bot_probability": round(ensemble_prob, 4),
            "cnn_probability": round(cnn_prob, 4),
            "xgboost_probability": round(gbm_prob, 4),
            "confidence": round(abs(ensemble_prob - 0.5) * 2, 4),
            "label": "Bot" if is_bot else "Human",
        }


predictor = BotPredictor()
