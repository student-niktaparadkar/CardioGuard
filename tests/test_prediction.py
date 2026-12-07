
from app.prediction import predict_heart_disease


def test_prediction_output():
    patient_data = {
        "age": 55,
        "sex": 1,
        "cp": 0,
        "trestbps": 140,
        "chol": 250,
        "fbs": 0,
        "restecg": 1,
        "thalach": 150,
        "exang": 0,
        "oldpeak": 1.5,
        "slope": 1,
        "ca": 0,
        "thal": 2
    }

    result = predict_heart_disease(patient_data)

    assert result["prediction"] in [0, 1]
    assert 0 <= result["risk_probability"] <= 100
