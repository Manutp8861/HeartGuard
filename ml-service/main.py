"""
ML Service — FastAPI
Exposes /predict endpoint for heart risk prediction.
Input: wearable features only (no clinical lab values)
Output: risk_level (Low/Medium/High) + confidence + contributing factors
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
import numpy as np
import joblib
import os

app = FastAPI(title="Heart Risk ML Service", version="1.0.0")

# Load model artifacts
MODEL_PATH = "model/heart_risk_model.pkl"
SCALER_PATH = "model/scaler.pkl"
FEATURES_PATH = "model/feature_names.pkl"

model = None
scaler = None
feature_names = None


@app.on_event("startup")
def load_model():
    global model, scaler, feature_names
    if not os.path.exists(MODEL_PATH):
        raise RuntimeError("Model not found. Run generate_and_train.py first.")
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    feature_names = joblib.load(FEATURES_PATH)
    print("Model loaded successfully.")


class WearableInput(BaseModel):
    age: int = Field(..., ge=18, le=100, description="User age in years")
    sex: int = Field(..., ge=0, le=1, description="0=Female, 1=Male")
    resting_heart_rate: float = Field(..., ge=30, le=150, description="Resting HR in bpm")
    max_heart_rate: float = Field(..., ge=60, le=220, description="Max HR in bpm")
    hrv: float = Field(..., ge=1, le=150, description="Heart Rate Variability in ms")
    spo2: float = Field(..., ge=80, le=100, description="Blood oxygen saturation %")
    sleep_hours: float = Field(..., ge=0, le=14, description="Sleep duration in hours")
    sleep_quality: float = Field(..., ge=0, le=100, description="Sleep quality score 0-100")
    daily_steps: int = Field(..., ge=0, le=50000, description="Daily step count")
    stress_score: float = Field(..., ge=0, le=100, description="Stress score 0-100")


class PredictionResponse(BaseModel):
    risk_level: str
    risk_score: int
    confidence: float
    probabilities: dict
    contributing_factors: list
    recommendation: str


RISK_LABELS = {0: "Low", 1: "Medium", 2: "High"}
RISK_SCORES = {0: 20, 1: 55, 2: 85}

RECOMMENDATIONS = {
    "Low": "Your heart health looks good. Keep up your active lifestyle and healthy sleep habits.",
    "Medium": "Some indicators need attention. Consider increasing physical activity and improving sleep quality.",
    "High": "Several risk indicators are elevated. Please consult a cardiologist soon and monitor closely."
}


def get_contributing_factors(input_data: dict, risk_level: int) -> list:
    """Identify which features are contributing most to the risk."""
    factors = []

    if input_data["resting_heart_rate"] > 80:
        factors.append({
            "factor": "Elevated Resting Heart Rate",
            "value": f"{input_data['resting_heart_rate']} bpm",
            "normal": "60-80 bpm",
            "severity": "high" if input_data["resting_heart_rate"] > 90 else "medium"
        })

    if input_data["hrv"] < 30:
        factors.append({
            "factor": "Low Heart Rate Variability",
            "value": f"{input_data['hrv']} ms",
            "normal": "> 40 ms",
            "severity": "high" if input_data["hrv"] < 20 else "medium"
        })

    if input_data["spo2"] < 96:
        factors.append({
            "factor": "Low Blood Oxygen",
            "value": f"{input_data['spo2']}%",
            "normal": "97-100%",
            "severity": "high" if input_data["spo2"] < 94 else "medium"
        })

    if input_data["sleep_hours"] < 6:
        factors.append({
            "factor": "Insufficient Sleep",
            "value": f"{input_data['sleep_hours']} hours",
            "normal": "7-9 hours",
            "severity": "medium"
        })

    if input_data["sleep_quality"] < 60:
        factors.append({
            "factor": "Poor Sleep Quality",
            "value": f"{input_data['sleep_quality']}/100",
            "normal": "> 70/100",
            "severity": "medium"
        })

    if input_data["daily_steps"] < 4000:
        factors.append({
            "factor": "Low Physical Activity",
            "value": f"{input_data['daily_steps']} steps/day",
            "normal": "> 7500 steps/day",
            "severity": "medium"
        })

    if input_data["stress_score"] > 60:
        factors.append({
            "factor": "High Stress Level",
            "value": f"{input_data['stress_score']}/100",
            "normal": "< 40/100",
            "severity": "high" if input_data["stress_score"] > 75 else "medium"
        })

    if not factors:
        factors.append({
            "factor": "All indicators within normal range",
            "value": "—",
            "normal": "—",
            "severity": "low"
        })

    return factors


@app.get("/health")
def health_check():
    return {"status": "ok", "model_loaded": model is not None}


@app.post("/predict", response_model=PredictionResponse)
def predict(data: WearableInput):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    input_dict = data.dict()
    input_array = np.array([[input_dict[f] for f in feature_names]])

    input_scaled = scaler.transform(input_array)

    probabilities = model.predict_proba(input_scaled)[0]
    predicted_class = int(np.argmax(probabilities))
    confidence = float(np.max(probabilities))

    risk_label = RISK_LABELS[predicted_class]
    risk_score = RISK_SCORES[predicted_class]

    prob_dict = {
        "Low": round(float(probabilities[0]), 3),
        "Medium": round(float(probabilities[1]), 3),
        "High": round(float(probabilities[2]), 3)
    }

    factors = get_contributing_factors(input_dict, predicted_class)
    recommendation = RECOMMENDATIONS[risk_label]

    return PredictionResponse(
        risk_level=risk_label,
        risk_score=risk_score,
        confidence=round(confidence, 3),
        probabilities=prob_dict,
        contributing_factors=factors,
        recommendation=recommendation
    )
