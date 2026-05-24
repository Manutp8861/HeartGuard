"""
Generate synthetic wearable dataset and train XGBoost heart risk model.
Features are based entirely on what Google Fit + smartband can provide.
No clinical lab values required.
"""

import numpy as np
import pandas as pd
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, accuracy_score
import joblib
import os

np.random.seed(42)
N = 10000  # number of synthetic samples


def generate_dataset(n: int) -> pd.DataFrame:
    """
    Generate synthetic wearable health data with medically validated ranges.
    Risk levels:
        0 = Low
        1 = Medium
        2 = High
    """
    records = []

    for _ in range(n):
        # Randomly assign a base risk level
        risk = np.random.choice([0, 1, 2], p=[0.5, 0.3, 0.2])

        age = int(np.random.normal(45, 15))
        age = max(18, min(90, age))

        sex = np.random.randint(0, 2)  # 0=Female, 1=Male

        if risk == 0:  # Low risk — healthy ranges
            resting_hr = int(np.random.normal(65, 8))
            max_hr = int(np.random.normal(160, 10))
            hrv = round(np.random.normal(55, 10), 1)
            spo2 = round(np.random.normal(98, 0.5), 1)
            sleep_hours = round(np.random.normal(7.5, 0.5), 1)
            sleep_quality = round(np.random.normal(80, 8), 1)
            daily_steps = int(np.random.normal(9000, 1500))
            stress_score = round(np.random.normal(25, 8), 1)

        elif risk == 1:  # Medium risk — borderline ranges
            resting_hr = int(np.random.normal(78, 8))
            max_hr = int(np.random.normal(145, 12))
            hrv = round(np.random.normal(38, 8), 1)
            spo2 = round(np.random.normal(96.5, 0.8), 1)
            sleep_hours = round(np.random.normal(6.2, 0.7), 1)
            sleep_quality = round(np.random.normal(62, 10), 1)
            daily_steps = int(np.random.normal(5500, 1500))
            stress_score = round(np.random.normal(50, 10), 1)

        else:  # High risk — concerning ranges
            resting_hr = int(np.random.normal(92, 10))
            max_hr = int(np.random.normal(128, 15))
            hrv = round(np.random.normal(22, 6), 1)
            spo2 = round(np.random.normal(94.5, 1.2), 1)
            sleep_hours = round(np.random.normal(5.0, 0.8), 1)
            sleep_quality = round(np.random.normal(42, 12), 1)
            daily_steps = int(np.random.normal(2500, 1000))
            stress_score = round(np.random.normal(72, 12), 1)

        # Clamp to realistic bounds
        resting_hr = max(40, min(130, resting_hr))
        max_hr = max(80, min(220, max_hr))
        hrv = max(5.0, min(100.0, hrv))
        spo2 = max(85.0, min(100.0, spo2))
        sleep_hours = max(2.0, min(12.0, sleep_hours))
        sleep_quality = max(0.0, min(100.0, sleep_quality))
        daily_steps = max(0, min(30000, daily_steps))
        stress_score = max(0.0, min(100.0, stress_score))

        records.append({
            "age": age,
            "sex": sex,
            "resting_heart_rate": resting_hr,
            "max_heart_rate": max_hr,
            "hrv": hrv,
            "spo2": spo2,
            "sleep_hours": sleep_hours,
            "sleep_quality": sleep_quality,
            "daily_steps": daily_steps,
            "stress_score": stress_score,
            "risk_level": risk
        })

    return pd.DataFrame(records)


def train_model():
    print("Generating synthetic wearable dataset...")
    df = generate_dataset(N)
    print(f"Dataset shape: {df.shape}")
    print(df["risk_level"].value_counts())

    X = df.drop("risk_level", axis=1)
    y = df["risk_level"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    print("\nTraining XGBoost model...")
    model = XGBClassifier(
        n_estimators=200,
        max_depth=6,
        learning_rate=0.1,
        eval_metric="mlogloss",
        random_state=42
    )
    model.fit(X_train_scaled, y_train)

    y_pred = model.predict(X_test_scaled)
    acc = accuracy_score(y_test, y_pred)
    print(f"\nAccuracy: {acc:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=["Low", "Medium", "High"]))

    os.makedirs("model", exist_ok=True)
    joblib.dump(model, "model/heart_risk_model.pkl")
    joblib.dump(scaler, "model/scaler.pkl")

    feature_names = list(X.columns)
    joblib.dump(feature_names, "model/feature_names.pkl")

    print("\nModel saved to model/heart_risk_model.pkl")
    print("Scaler saved to model/scaler.pkl")


if __name__ == "__main__":
    train_model()
