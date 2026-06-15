"""
Training pipeline:
1. Generate / load dataset
2. Build TF-IDF + numerical feature pipeline
3. Train CNN model
4. Train LightGBM model (equivalent to XGBoost; used because Python 3.14 lacks XGBoost wheels)
5. Build CNN + GBM ensemble
6. Evaluate all models with F1-score (bot class)
7. Save everything to saved_model/
"""

import os
import sys
import json
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    f1_score, precision_score, recall_score, accuracy_score,
    confusion_matrix, classification_report,
)
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
import lightgbm as lgb
import joblib

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from data.generate_dataset import generate_dataset
from model.features import FeaturePipeline
from model.cnn_model import BotDetectorCNN

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "saved_model")
DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "dataset.csv")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
EPOCHS = 20
BATCH_SIZE = 64
LR = 1e-3


def load_data():
    if not os.path.exists(DATA_PATH):
        print("Generating dataset …")
        generate_dataset(n_bots=2000, n_humans=2000, output_path=DATA_PATH)
    return pd.read_csv(DATA_PATH)


def train_cnn(X_train, y_train, X_val, y_val, input_dim):
    model = BotDetectorCNN(input_dim).to(DEVICE)
    pos_weight = torch.tensor([(y_train == 0).sum() / (y_train == 1).sum()]).to(DEVICE)
    criterion = nn.BCEWithLogitsLoss(pos_weight=pos_weight)
    optimizer = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=EPOCHS)

    Xt = torch.tensor(X_train, dtype=torch.float32)
    yt = torch.tensor(y_train, dtype=torch.float32).unsqueeze(1)
    loader = DataLoader(TensorDataset(Xt, yt), batch_size=BATCH_SIZE, shuffle=True)

    best_f1, best_state = 0.0, None
    history = []

    for epoch in range(1, EPOCHS + 1):
        model.train()
        total_loss = 0
        for xb, yb in loader:
            xb, yb = xb.to(DEVICE), yb.to(DEVICE)
            optimizer.zero_grad()
            loss = criterion(model(xb), yb)
            loss.backward()
            optimizer.step()
            total_loss += loss.item()
        scheduler.step()

        model.eval()
        with torch.no_grad():
            xv = torch.tensor(X_val, dtype=torch.float32).to(DEVICE)
            logits = model(xv).squeeze().cpu().numpy()
            preds = (logits > 0).astype(int)
        f1 = f1_score(y_val, preds)
        avg_loss = total_loss / len(loader)
        history.append({"epoch": epoch, "loss": round(avg_loss, 4), "val_f1": round(f1, 4)})
        print(f"  Epoch {epoch:2d} | loss={avg_loss:.4f} | val F1={f1:.4f}")
        if f1 > best_f1:
            best_f1, best_state = f1, {k: v.clone() for k, v in model.state_dict().items()}

    model.load_state_dict(best_state)
    return model, history


def cnn_predict_proba(model, X):
    model.eval()
    with torch.no_grad():
        xt = torch.tensor(X, dtype=torch.float32).to(DEVICE)
        logits = model(xt).squeeze().cpu().numpy()
    return 1 / (1 + np.exp(-logits))


def main():
    os.makedirs(MODEL_DIR, exist_ok=True)

    print("Loading data …")
    df = load_data()
    print(f"  {len(df)} rows | bots: {df['label'].sum()} | humans: {(df['label']==0).sum()}")

    print("\nBuilding feature pipeline …")
    pipeline = FeaturePipeline(tfidf_max_features=500, model_dir=MODEL_DIR)
    X = pipeline.fit_transform(df)
    y = df["label"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    X_train, X_val, y_train, y_val = train_test_split(
        X_train, y_train, test_size=0.1, random_state=42, stratify=y_train
    )
    print(f"  Train: {len(X_train)} | Val: {len(X_val)} | Test: {len(X_test)}")

    results = {}

    # ── Logistic Regression (baseline) ───────────────────────────────────────
    print("\n[1/4] Training Logistic Regression baseline …")
    lr = LogisticRegression(max_iter=1000, C=1.0, class_weight="balanced")
    lr.fit(X_train, y_train)
    lr_pred = lr.predict(X_test)
    results["logistic_regression"] = {
        "accuracy": float(accuracy_score(y_test, lr_pred)),
        "f1": float(f1_score(y_test, lr_pred)),
        "precision": float(precision_score(y_test, lr_pred)),
        "recall": float(recall_score(y_test, lr_pred)),
    }
    print(classification_report(y_test, lr_pred, target_names=["Human", "Bot"]))

    # ── Decision Tree ─────────────────────────────────────────────────────────
    print("\n[2/4] Training Decision Tree …")
    dt = DecisionTreeClassifier(max_depth=10, class_weight="balanced", random_state=42)
    dt.fit(X_train, y_train)
    dt_pred = dt.predict(X_test)
    results["decision_tree"] = {
        "accuracy": float(accuracy_score(y_test, dt_pred)),
        "f1": float(f1_score(y_test, dt_pred)),
        "precision": float(precision_score(y_test, dt_pred)),
        "recall": float(recall_score(y_test, dt_pred)),
    }
    print(classification_report(y_test, dt_pred, target_names=["Human", "Bot"]))

    # ── CNN ───────────────────────────────────────────────────────────────────
    print(f"\n[3/4] Training CNN on {DEVICE} …")
    cnn_model, cnn_history = train_cnn(X_train, y_train, X_val, y_val, pipeline.input_dim)
    cnn_prob = cnn_predict_proba(cnn_model, X_test)
    cnn_pred = (cnn_prob > 0.5).astype(int)
    results["cnn"] = {
        "accuracy": float(accuracy_score(y_test, cnn_pred)),
        "f1": float(f1_score(y_test, cnn_pred)),
        "precision": float(precision_score(y_test, cnn_pred)),
        "recall": float(recall_score(y_test, cnn_pred)),
        "history": cnn_history,
    }
    print(classification_report(y_test, cnn_pred, target_names=["Human", "Bot"]))

    # ── LightGBM (XGBoost-equivalent gradient boosting) ──────────────────────
    print("\n[4/4] Training LightGBM (gradient boosting) …")
    scale_pos = float((y_train == 0).sum()) / float((y_train == 1).sum())
    gbm = lgb.LGBMClassifier(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        scale_pos_weight=scale_pos,
        random_state=42,
        verbose=-1,
    )
    gbm.fit(X_train, y_train, eval_set=[(X_val, y_val)])
    gbm_prob = gbm.predict_proba(X_test)[:, 1]
    gbm_pred = (gbm_prob > 0.5).astype(int)
    results["xgboost"] = {   # key kept as "xgboost" for frontend compatibility
        "accuracy": float(accuracy_score(y_test, gbm_pred)),
        "f1": float(f1_score(y_test, gbm_pred)),
        "precision": float(precision_score(y_test, gbm_pred)),
        "recall": float(recall_score(y_test, gbm_pred)),
    }
    print(classification_report(y_test, gbm_pred, target_names=["Human", "Bot"]))

    # ── CNN + GBM Ensemble ────────────────────────────────────────────────────
    print("\n[Ensemble] CNN + LightGBM soft voting …")
    ensemble_prob = 0.5 * cnn_prob + 0.5 * gbm_prob
    ensemble_pred = (ensemble_prob > 0.5).astype(int)
    results["ensemble"] = {
        "accuracy": float(accuracy_score(y_test, ensemble_pred)),
        "f1": float(f1_score(y_test, ensemble_pred)),
        "precision": float(precision_score(y_test, ensemble_pred)),
        "recall": float(recall_score(y_test, ensemble_pred)),
        "confusion_matrix": confusion_matrix(y_test, ensemble_pred).tolist(),
    }
    print(classification_report(y_test, ensemble_pred, target_names=["Human", "Bot"]))

    # ── Save ──────────────────────────────────────────────────────────────────
    print(f"\nSaving models to {MODEL_DIR} …")
    pipeline.save()
    torch.save(cnn_model.state_dict(), os.path.join(MODEL_DIR, "cnn_weights.pt"))
    joblib.dump(gbm, os.path.join(MODEL_DIR, "xgboost.pkl"))
    joblib.dump(lr, os.path.join(MODEL_DIR, "logistic_regression.pkl"))
    joblib.dump(dt, os.path.join(MODEL_DIR, "decision_tree.pkl"))

    meta = {"input_dim": pipeline.input_dim, "tfidf_max_features": pipeline.tfidf_max_features}
    with open(os.path.join(MODEL_DIR, "meta.json"), "w") as f:
        json.dump(meta, f)

    with open(os.path.join(MODEL_DIR, "results.json"), "w") as f:
        json.dump(results, f, indent=2)

    print("\n=== Final Summary (F1 for bot class) ===")
    for name, r in results.items():
        print(f"  {name:<25} F1={r['f1']:.4f}  Acc={r['accuracy']:.4f}")
    print("Done.")


if __name__ == "__main__":
    main()
