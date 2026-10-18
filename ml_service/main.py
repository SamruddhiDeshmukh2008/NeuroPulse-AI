import os
import re
import json
import joblib
import numpy as np
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Determine paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ARTIFACTS_DIR = os.path.join(BASE_DIR, "model_artifacts")

app = FastAPI(
    title="NeuroPulse Lite - ML Service",
    description="FastAPI service serving text screening and behavioural anomaly models",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for models and configuration
text_model = None
anomaly_model = None
config_data = {}
metrics_data = {}

def clean_text(text: str) -> str:
    """Preprocess text identically to training notebook."""
    text = str(text).lower()
    text = re.sub(r"http\S+|www\.\S+", " ", text)   # remove URLs
    text = re.sub(r"[^a-z\s]", " ", text)           # keep letters only
    text = re.sub(r"\s+", " ", text).strip()        # collapse spaces
    return text

@app.on_event("startup")
def load_artifacts():
    global text_model, anomaly_model, config_data, metrics_data
    try:
        config_path = os.path.join(ARTIFACTS_DIR, "config.json")
        if os.path.exists(config_path):
            with open(config_path, "r", encoding="utf-8") as f:
                config_data = json.load(f)

        metrics_path = os.path.join(ARTIFACTS_DIR, "metrics.json")
        if os.path.exists(metrics_path):
            with open(metrics_path, "r", encoding="utf-8") as f:
                metrics_data = json.load(f)

        text_model_path = os.path.join(ARTIFACTS_DIR, "text_model.pkl")
        if os.path.exists(text_model_path):
            text_model = joblib.load(text_model_path)
            print("Successfully loaded text_model.pkl")

        anomaly_model_path = os.path.join(ARTIFACTS_DIR, "anomaly_model.pkl")
        if os.path.exists(anomaly_model_path):
            anomaly_model = joblib.load(anomaly_model_path)
            print("Successfully loaded anomaly_model.pkl")

    except Exception as e:
        print(f"Error loading artifacts: {e}")

class TextAnalysisRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Journal or screening text")

class TextAnalysisResponse(BaseModel):
    label: str
    risk_level: str
    confidence: float
    probability: float
    disclaimer: str
    model_version: str

class BehaviourLogItem(BaseModel):
    sleep_hours: float
    steps: float
    screen_time_hours: float

class BehaviourAnalysisRequest(BaseModel):
    current: BehaviourLogItem
    history: Optional[List[BehaviourLogItem]] = []

class BehaviourAnalysisResponse(BaseModel):
    is_anomaly: bool
    anomaly_score: float
    status: str
    details: Dict[str, Any]

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "neuropulse-ml-service",
        "text_model_loaded": text_model is not None,
        "anomaly_model_loaded": anomaly_model is not None,
    }

@app.get("/metrics")
def get_metrics():
    return metrics_data

@app.get("/config")
def get_config():
    return config_data

@app.post("/predict/text", response_model=TextAnalysisResponse)
def predict_text(request: TextAnalysisRequest):
    if text_model is None:
        raise HTTPException(status_code=503, detail="Text model not loaded")

    raw_text = request.text.strip()
    cleaned = clean_text(raw_text)

    if not cleaned:
        cleaned = "neutral mood"

    try:
        # Predict probability for class 1 (indicators detected)
        probs = text_model.predict_proba([cleaned])[0]
        # Class 1 probability
        prob_signs = float(probs[1]) if len(probs) > 1 else float(probs[0])
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

    low_max = config_data.get("risk_thresholds", {}).get("low_max", 0.40)
    med_max = config_data.get("risk_thresholds", {}).get("medium_max", 0.70)

    if prob_signs <= low_max:
        risk_level = "Low"
        label = "No Significant Indicators Detected"
        # Confidence reflects certainty of low risk (1 - prob) or at least 0.60
        confidence = max(0.60, round(1.0 - prob_signs, 2))
    elif prob_signs <= med_max:
        risk_level = "Medium"
        label = "Mild to Moderate Anxiety / Stress Indicators"
        confidence = round(0.50 + abs(prob_signs - 0.50), 2)
    else:
        risk_level = "High"
        label = "Depressive / Crisis Indicators Detected"
        confidence = max(0.70, round(prob_signs, 2))

    disclaimer = ""

    return TextAnalysisResponse(
        label=label,
        risk_level=risk_level,
        confidence=confidence,
        probability=round(prob_signs, 4),
        disclaimer=disclaimer,
        model_version="1.0-logistic-regression"
    )

@app.post("/predict/behaviour", response_model=BehaviourAnalysisResponse)
def predict_behaviour(request: BehaviourAnalysisRequest):
    if anomaly_model is None:
        raise HTTPException(status_code=503, detail="Anomaly model not loaded")

    curr = request.current
    history = request.history or []

    if len(history) >= 3:
        sleeps = [h.sleep_hours for h in history]
        steps_list = [h.steps for h in history]
        screens = [h.screen_time_hours for h in history]

        mean_sleep, std_sleep = np.mean(sleeps), np.std(sleeps) or 1.0
        mean_steps, std_steps = np.mean(steps_list), np.std(steps_list) or 1000.0
        mean_screen, std_screen = np.mean(screens), np.std(screens) or 1.0

        z_sleep = float((curr.sleep_hours - mean_sleep) / std_sleep)
        z_steps = float((curr.steps - mean_steps) / std_steps)
        z_screen = float((curr.screen_time_hours - mean_screen) / std_screen)
    else:
        # Default baselines from synthetic training distribution
        z_sleep = float((curr.sleep_hours - 7.0) / 1.2)
        z_steps = float((curr.steps - 6500) / 2500)
        z_screen = float((curr.screen_time_hours - 4.5) / 1.5)

    feat_vector = np.array([[
        curr.sleep_hours,
        curr.steps,
        curr.screen_time_hours,
        z_sleep,
        z_steps,
        z_screen
    ]])

    try:
        pred = anomaly_model.predict(feat_vector)[0]
        # In IsolationForest, -1 indicates anomaly, 1 indicates normal
        is_anomaly = bool(pred == -1)
        score = float(anomaly_model.decision_function(feat_vector)[0])
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

    return BehaviourAnalysisResponse(
        is_anomaly=is_anomaly,
        anomaly_score=round(score, 4),
        status="Anomaly Detected" if is_anomaly else "Normal Routine",
        details={
            "z_sleep_hours": round(z_sleep, 2),
            "z_steps": round(z_steps, 2),
            "z_screen_time_hours": round(z_screen, 2)
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=False)
