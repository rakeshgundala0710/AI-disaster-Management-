from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.database.models import PredictionLog
from app.schemas.schemas import PredictionRequest, PredictionResponse
from app.ml.predict import predict_disaster_risk

router = APIRouter(prefix="/predict", tags=["AI ML Prediction"])

@router.post("", response_model=PredictionResponse)
def run_prediction(payload: PredictionRequest, db: Session = Depends(get_db)):
    input_dict = payload.model_dump(by_alias=True)
    result = predict_disaster_risk(input_dict)

    # Persist prediction log to database for audit history
    log = PredictionLog(
        id=f"PRED-{int(result['riskScore'])}-{result['timestamp'][-6:]}",
        hazard_type=result["disasterType"],
        location=result["location"],
        risk_score=result["riskScore"],
        severity=result["severity"],
        confidence=result["confidence"],
        base_value=result["baseValue"],
        model_version=result["modelVersion"],
        inputs=input_dict,
        shap_contributions=result["shapContributions"]
    )
    db.add(log)
    db.commit()

    return result

