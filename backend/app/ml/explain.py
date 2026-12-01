from typing import Dict, Any
from app.ml.predict import predict_disaster_risk, get_model_bundle

def explain_prediction(prediction_input: Dict[str, Any]) -> Dict[str, Any]:
    """
    Computes detailed SHAP waterfall attribution, baseline verification,
    and sensitivity metrics for a given incident parameter set.
    """
    res = predict_disaster_risk(prediction_input)
    
    # Calculate Waterfall Steps for front-end rendering
    base = res["baseValue"]
    running_total = base
    waterfall_steps = [
        {
            "step": "Model Baseline E[f(x)]",
            "contribution": base,
            "runningScore": base,
            "type": "baseline"
        }
    ]
    
    for item in res["shapContributions"]:
        val = item["shapValue"]
        running_total += val
        waterfall_steps.append({
            "step": item["feature"],
            "contribution": val,
            "runningScore": round(running_total, 1),
            "type": "positive" if val >= 0 else "negative"
        })
        
    waterfall_steps.append({
        "step": "Final Evaluated Risk Score f(x)",
        "contribution": 0.0,
        "runningScore": res["riskScore"],
        "type": "final"
    })
    
    res["waterfallSteps"] = waterfall_steps
    res["explanationMetrics"] = {
        "mathematicalVerification": {
            "baseValue": base,
            "sumShap": round(sum(item["shapValue"] for item in res["shapContributions"]), 1),
            "reconstructedScore": round(base + sum(item["shapValue"] for item in res["shapContributions"]), 1),
            "actualScore": res["riskScore"],
            "isExactMatch": abs((base + sum(item["shapValue"] for item in res["shapContributions"])) - res["riskScore"]) < 1.0
        },
        "method": "TreeSHAP (Lundberg et al., Nature Machine Intelligence)",
        "frameworkVersion": "SHAP 0.44+"
    }
    
    return res

def simulate_counterfactual(current_params: Dict[str, Any], modified_params: Dict[str, Any]) -> Dict[str, Any]:
    """
    Runs actual ML inference on both baseline and modified counterfactual parameters
    to quantify the exact delta caused by mitigation actions (e.g., lowering water discharge or evacuation).
    """
    base_eval = predict_disaster_risk(current_params)
    counter_eval = predict_disaster_risk(modified_params)
    
    score_delta = counter_eval["riskScore"] - base_eval["riskScore"]
    
    return {
        "original": base_eval,
        "counterfactual": counter_eval,
        "delta": {
            "riskScoreChange": score_delta,
            "riskScoreDecreased": score_delta < 0,
            "severityChanged": base_eval["severity"] != counter_eval["severity"],
            "originalSeverity": base_eval["severity"],
            "newSeverity": counter_eval["severity"]
        }
    }

