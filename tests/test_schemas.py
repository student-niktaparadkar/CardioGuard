
import pytest
from pydantic import ValidationError
from app.schemas import HeartDiseaseInput


def test_valid_patient_data():
    data = {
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

    patient = HeartDiseaseInput(**data)

    assert patient.age == 55
    assert patient.chol == 250


def test_invalid_age():
    data = {
        "age": 150,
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

    with pytest.raises(ValidationError):
        HeartDiseaseInput(**data)


def test_invalid_chest_pain_type():
    data = {
        "age": 55,
        "sex": 1,
        "cp": 5,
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

    with pytest.raises(ValidationError):
        HeartDiseaseInput(**data)
