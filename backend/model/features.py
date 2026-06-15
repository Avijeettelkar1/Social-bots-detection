"""
Feature engineering pipeline:
- NLP text cleaning + TF-IDF for tweet text
- Numerical/metadata feature extraction
- Combined feature vector for model input
"""

import re
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import StandardScaler
import joblib
import os

NUMERICAL_COLS = [
    "followers_count",
    "friends_count",
    "statuses_count",
    "favourites_count",
    "listed_count",
    "account_age_days",
    "verified",
    "has_profile_image",
    "has_url",
    "default_profile",
    "geo_enabled",
    # Derived features
    "followers_friends_ratio",
    "statuses_per_day",
    "bio_length",
    "screen_name_length",
    "name_has_numbers",
    "url_density",
]


def clean_text(text: str) -> str:
    if not isinstance(text, str):
        return ""
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", " url ", text)
    text = re.sub(r"@\w+", " mention ", text)
    text = re.sub(r"#(\w+)", r" \1 ", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["followers_count"] = df["followers_count"].fillna(0)
    df["friends_count"] = df["friends_count"].fillna(1)
    df["statuses_count"] = df["statuses_count"].fillna(0)
    df["favourites_count"] = df["favourites_count"].fillna(0)
    df["listed_count"] = df["listed_count"].fillna(0)
    df["account_age_days"] = df["account_age_days"].fillna(1)

    df["followers_friends_ratio"] = df["followers_count"] / (df["friends_count"] + 1)
    df["statuses_per_day"] = df["statuses_count"] / (df["account_age_days"] + 1)
    df["bio_length"] = df["description"].fillna("").apply(len)
    df["screen_name_length"] = df["screen_name"].fillna("").apply(len)
    df["name_has_numbers"] = df["screen_name"].fillna("").apply(
        lambda x: int(bool(re.search(r"\d", x)))
    )
    df["url_density"] = df["tweet_text"].fillna("").apply(
        lambda x: x.lower().count("http") / (len(x.split()) + 1)
    )
    return df


class FeaturePipeline:
    def __init__(self, tfidf_max_features=500, model_dir="saved_model"):
        self.tfidf_max_features = tfidf_max_features
        self.model_dir = model_dir
        self.tfidf = TfidfVectorizer(
            max_features=tfidf_max_features,
            ngram_range=(1, 2),
            sublinear_tf=True,
            min_df=2,
        )
        self.scaler = StandardScaler()
        self.fitted = False

    def fit_transform(self, df: pd.DataFrame):
        df = engineer_features(df)
        text_clean = df["tweet_text"].fillna("").apply(clean_text)
        tfidf_matrix = self.tfidf.fit_transform(text_clean).toarray()
        num_matrix = df[NUMERICAL_COLS].values.astype(np.float32)
        num_matrix = self.scaler.fit_transform(num_matrix)
        X = np.hstack([num_matrix, tfidf_matrix]).astype(np.float32)
        self.fitted = True
        return X

    def transform(self, df: pd.DataFrame):
        df = engineer_features(df)
        text_clean = df["tweet_text"].fillna("").apply(clean_text)
        tfidf_matrix = self.tfidf.transform(text_clean).toarray()
        num_matrix = df[NUMERICAL_COLS].values.astype(np.float32)
        num_matrix = self.scaler.transform(num_matrix)
        X = np.hstack([num_matrix, tfidf_matrix]).astype(np.float32)
        return X

    def save(self):
        os.makedirs(self.model_dir, exist_ok=True)
        joblib.dump(self.tfidf, os.path.join(self.model_dir, "tfidf.pkl"))
        joblib.dump(self.scaler, os.path.join(self.model_dir, "scaler.pkl"))

    def load(self):
        self.tfidf = joblib.load(os.path.join(self.model_dir, "tfidf.pkl"))
        self.scaler = joblib.load(os.path.join(self.model_dir, "scaler.pkl"))
        self.fitted = True

    @property
    def input_dim(self):
        return len(NUMERICAL_COLS) + self.tfidf_max_features
