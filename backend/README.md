# AEGIS-AI Backend Service

Production-ready FastAPI backend with machine learning flood severity prediction, TreeSHAP explainability, USGS earthquake telemetry, and dynamic emergency multi-resource allocation.

## Prerequisites
- Python 3.10+ (tested and running on Python 3.13)
- Dependencies installed: `fastapi`, `uvicorn`, `sqlalchemy`, `scikit-learn`, `shap`, `pandas`, `numpy`, `requests`

## Running the Backend

```bash
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Interactive API documentation will be available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Running Tests

```bash
cd backend
python -m pytest tests/test_api.py -v
```

## Training the ML Flood Model

```bash
cd backend
python -m app.ml.train
```

