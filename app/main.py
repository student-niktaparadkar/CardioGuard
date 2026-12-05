
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.schemas import HeartDiseaseInput
from app.prediction import predict_heart_disease
from app.database import get_db
from app.models import PredictionHistory


# Initialize FastAPI
app = FastAPI(
    title="CardioGuard API",
    description="Heart Disease Risk Prediction System",
    version="1.0.0"
)


# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Home route
@app.get("/")
def home():
    return {
        "message": "CardioGuard API is running successfully!"
    }


# Prediction route
@app.post("/predict")
def predict(
    data: HeartDiseaseInput,
    db: Session = Depends(get_db)
):

    # Generate ML prediction
    result = predict_heart_disease(data.model_dump())

    # Create database record
    new_record = PredictionHistory(
        **data.model_dump(),
        prediction=result["prediction"],
        risk_probability=result["risk_probability"]
    )

    try:
        # Save prediction in MySQL
        db.add(new_record)
        db.commit()
        db.refresh(new_record)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save prediction in database"
        )

    return {
        "message": "Prediction completed successfully",
        "prediction": result["prediction"],
        "risk_probability": result["risk_probability"]
    }


# Get prediction history
@app.get("/history")
def get_prediction_history(db: Session = Depends(get_db)):

    records = (
        db.query(PredictionHistory)
        .order_by(PredictionHistory.id.desc())
        .all()
    )

    return records


@app.delete("/history")
def delete_prediction_history(db: Session = Depends(get_db)):

    try:
        deleted_count = db.query(PredictionHistory).delete(
            synchronize_session=False
        )

        db.commit()

        return {
            "message": "Prediction history deleted successfully",
            "deleted_records": deleted_count
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete prediction history"
        )
