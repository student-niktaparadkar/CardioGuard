import joblib
import pandas as pd
from pathlib import Path


# Load trained model
MODEL_PATH = (
    Path(__file__).resolve().parent.parent
    / "models"
    / "heart_disease_model.pkl"
)

model = joblib.load(MODEL_PATH)


def predict_heart_disease(input_data):

    # Convert input into DataFrame
    input_df = pd.DataFrame([input_data])

    # Make prediction
    prediction = model.predict(input_df)[0]

    # Calculate probability
    probability = model.predict_proba(input_df)[0][1]

    return {
        "prediction": int(prediction),
        "risk_probability": round(float(probability) * 100, 2)
    }