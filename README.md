# AEGIS-AI: Disaster Severity Prediction & Dynamic Multi-Resource Command

An emergency operations command dashboard web application featuring **Explainable AI (XAI)** based disaster severity classification and **dynamic multi-resource allocation** for disaster management and emergency response.

---

## 🌟 Key Capabilities & Features

### 1. Modern Command Center Design
- **Emergency Operations Center (EOC) UI**: Dark navy navigation sidebar (`#0F172A`), clean light dashboard workspace, and multi-tier severity indicators:
  - 🔴 **Critical** (Red `#EF4444`, pulsating alerts, Level-IV immediate evac)
  - 🟠 **High** (Orange `#F97316`, severe structural threat)
  - 🟡 **Medium** (Yellow `#F59E0B`, advisory alert)
  - 🟢 **Low** (Green `#10B981`, localized monitoring)
- **Real-time UTC & Local Synchronized Clocks** and active broadcast banner.
- **Audio Siren Ping**: Web Audio API frequency oscillator for critical incident alarms.

### 2. Main Dashboard & Operations Analytics
- **5 High-Level Metric Cards**: Active Disasters, Critical Incidents, People Affected, Available Resources, and Deployed Tactical Units.
- **Severity Distribution**: Recharts donut chart with incident counts and percentage breakdown.
- **Emergency Resource Allocation**: Stacked bar chart comparing deployed vs available inventory across 8 categories.
- **Regional Disaster Impact**: Geographical analysis of people affected across Northern, Eastern, Southern, Western, and North-Eastern zones.
- **Incident Response Timeline**: Real-time chronological action log tracking air drops, sluice gate releases, and rescues.

### 3. Geospatial Disaster Monitoring
- **React Leaflet Map**: Powered by OpenStreetMap.
- **Dynamic Markers**: Color-coded markers corresponding to incident severity with pulsating radar rings for Critical disasters.
- **Multi-Filter Bar**: Filter simultaneously by Hazard Type (*Flood, Earthquake, Cyclone, Wildfire, Landslide*) and Severity level.
- **Interactive Marker Dossiers**: Click any marker to view sensor readings, casualties, weather data, and quick actions to allocate resources or inspect AI explanations.

### 4. AI Disaster Severity Prediction Engine
- **Multi-Parametric ML Form**:
  - Hazard Type (*Flood, Cyclone, Earthquake, Wildfire, Landslide*)
  - Location
  - Seismic Magnitude ($M_w$)
  - Rainfall Level ($mm/24h$)
  - Surface Wind Velocity ($km/h$)
  - Population Density ($/km^2$)
  - Infrastructure Damage Index ($0-100\%$)
  - Affected Population Estimate
- **Visual Severity Gauge**: Semi-circular speedometer gauge from 0 to 100 with smooth needle and dynamic risk zones.
- **Preload Scenarios**: 1-click test scenarios for fast demonstrations (Odisha Super Cyclone, Chamoli Dam Breach, Bhuj Mw 6.2 Tremor, Urban Flood).
- **Ensemble Output**: Confidence percentage, Top 3 influencing drivers, Feature Importance chart, and synthesized AI rationale.

### 5. Explainable AI (XAI) & Counterfactual Simulator
- **TreeSHAP Feature Attribution**: Additive decomposition where baseline $E[f(x)] = 38.0$ plus feature Shapley values $\sum \phi_i$ equals the final risk score $f(x)$.
- **Positive vs Negative Drivers**:
  - Red (+): Risk multipliers accelerating severity toward Critical.
  - Green (-): Topological or demographic buffers mitigating hazard escalation.
- **Interactive "What-If" Counterfactual Sandbox**:
  - Live sliders for rainfall, wind speed, damage percentage, and population.
  - Model recalculates in real-time ($<2ms$) with immediate visual feedback on threshold triggers.

### 6. Dynamic Multi-Resource Logistics Allocation
- **8 Core Categories**:
  1. 🚑 Ambulances
  2. 🩺 Medical Teams
  3. 🦺 Rescue Teams (NDRF / SDRF)
  4. 🚒 Fire Trucks & Tenders
  5. 📦 Food Supplies (7-day emergency ration kits)
  6. 💧 Water Supplies (Purified potable liters)
  7. 🛡️ Rescue Equipment (Inflatable boats, acoustic life detectors, drones)
  8. ⛺ Temporary Shelters (All-weather tents and pods)
- **Live Inventory Ledger**: Auto-updates available stock upon allocation.
- **Dispatch Tracking Table**: Transition lifecycle from `Pending` $\rightarrow$ `Dispatched` $\rightarrow$ `Completed`.

### 7. Emergency Response Teams Directory
- Registry of tactical battalions, medical trauma teams, hazmat squads, and logistics units.
- Full CRUD operations: **Add**, **Edit**, **Delete**, and filter by deployment readiness.

### 8. Disaster Reports & CSV Export
- Historical audit records with multi-criteria search.
- Response time analytics chart showing dispatch latency reductions.
- **Export to CSV**: Instant one-click file generation of active incident records.

### 9. Real-Time Broadcast & Warning Center
- Dispatch public safety bulletins to all connected dashboard stations.
- Web Audio API alarm ping with toggleable siren sound.

---

## 🛠️ Technology Stack

| Layer | Tools |
| :--- | :--- |
| **Framework** | React 18 (Vite 5) |
| **Language** | JavaScript (ESModules) |
| **Styling** | Tailwind CSS v3 |
| **Routing** | React Router DOM v6 |
| **Visualizations** | Recharts v2 (Bar, Pie, Line, Donut) |
| **Geospatial Maps** | React Leaflet v4 & Leaflet v1.9 |
| **Icons** | Lucide React |
| **HTTP Client** | Axios (with structured interceptors & fallback engine) |
| **State Management** | React Context API with LocalStorage Persistence |

---

## 🚀 Running the Project

1. **Start the Development Server:**
   ```powershell
   npm run dev
   ```
2. **Access in Browser:**
   - URL: `http://localhost:5173/`

3. **Build for Production:**
   ```powershell
   npm run build
   ```

4. **Preview Production Build:**
   ```powershell
   npm run preview
   ```

---

## 🐍 Integrating a Real Python ML / XAI Backend

The frontend is architected with a modular API service layer in `src/services/api.js` and `src/services/predictionService.js`.

To connect your Python FastAPI or Flask ML model:
1. Create a `.env` file in the project root:
   ```env
   VITE_API_URL=http://localhost:8000/api
   ```
2. In your FastAPI service, define the `/api/predict` endpoint:
   ```python
   from fastapi import FastAPI
   from pydantic import BaseModel
   import shap
   import joblib

   app = FastAPI()

   # Load pre-trained model (e.g. XGBoost / Random Forest)
   model = joblib.load("disaster_model.pkl")
   explainer = shap.TreeExplainer(model)

   @app.post("/api/predict")
   async def predict_disaster(payload: dict):
       # 1. Prepare features array
       features = [...]
       # 2. Predict risk score
       risk_score = float(model.predict([features])[0])
       # 3. Compute SHAP values
       shap_values = explainer.shap_values([features])[0]
       
       return {
           "severity": "Critical" if risk_score > 75 else "High" if risk_score > 55 else "Medium",
           "riskScore": int(risk_score),
           "confidence": 94.5,
           "shapContributions": [...],
           "featureImportance": [...]
       }
   ```
3. When the Python backend is running, the app automatically switches from simulated mode to live backend telemetry!

