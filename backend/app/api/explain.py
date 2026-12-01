from typing import Dict, Any
from fastapi import APIRouter
from app.ml.explain import explain_prediction, simulate_counterfactual

router = APIRouter(prefix="/explain", tags=["Explainable AI (XAI)"])

@router.post("")
def get_prediction_explanation(payload: Dict[str, Any]):
    return explain_prediction(payload)

@router.post("/what-if")
def run_what_if_counterfactual(payload: Dict[str, Any]):
    current_params = payload.get("currentParams", payload)
    modified_params = payload.get("modifiedParams", payload)
    return simulate_counterfactual(current_params, modified_params)

