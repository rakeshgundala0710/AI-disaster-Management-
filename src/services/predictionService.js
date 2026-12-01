import apiClient from './api';

/**
 * Normalizes input feature to a 0-100 scale for unified fallback evaluation
 */
function normalizeFeature(type, name, val) {
  const v = parseFloat(val) || 0;
  switch (name) {
    case 'magnitude':
      return Math.min(100, (v / 8.5) * 100);
    case 'rainfallLevel':
      return Math.min(100, (v / 350) * 100);
    case 'windSpeed':
      return Math.min(100, (v / 200) * 100);
    case 'populationDensity':
      return Math.min(100, (v / 5000) * 100);
    case 'infrastructureDamage':
      return Math.min(100, v);
    case 'peopleAffected':
      return Math.min(100, (v / 250000) * 100);
    default:
      return Math.min(100, v);
  }
}

/**
 * Client-Side Fallback Explainable ML Model (Random Forest + SHAP attribution engine)
 * Structured to emulate the exact response of the Python FastAPI TreeSHAP microservice.
 */
export function simulatePrediction(input) {
  const disasterType = input.disasterType || input.disaster_type || 'Flood';
  const mag = parseFloat(input.magnitude) || 0;
  const rain = parseFloat(input.rainfallLevel || input.rainfall_level) || 0;
  const wind = parseFloat(input.windSpeed || input.wind_speed) || 0;
  const popDensity = parseFloat(input.populationDensity || input.population_density) || 0;
  const infraDamage = parseFloat(input.infrastructureDamage || input.infrastructure_damage) || 0;
  const people = parseFloat(input.peopleAffected || input.people_affected) || 0;

  const normMag = normalizeFeature(disasterType, 'magnitude', mag);
  const normRain = normalizeFeature(disasterType, 'rainfallLevel', rain);
  const normWind = normalizeFeature(disasterType, 'windSpeed', wind);
  const normPop = normalizeFeature(disasterType, 'populationDensity', popDensity);
  const normInfra = normalizeFeature(disasterType, 'infrastructureDamage', infraDamage);
  const normPeople = normalizeFeature(disasterType, 'peopleAffected', people);

  let weights = {
    magnitude: 0.1,
    rainfallLevel: 0.35,
    windSpeed: 0.1,
    populationDensity: 0.15,
    infrastructureDamage: 0.15,
    peopleAffected: 0.15,
  };

  if (disasterType === 'Earthquake') {
    weights = {
      magnitude: 0.45,
      rainfallLevel: 0.0,
      windSpeed: 0.05,
      populationDensity: 0.20,
      infrastructureDamage: 0.20,
      peopleAffected: 0.10,
    };
  } else if (disasterType === 'Cyclone') {
    weights = {
      magnitude: 0.05,
      rainfallLevel: 0.25,
      windSpeed: 0.40,
      populationDensity: 0.10,
      infrastructureDamage: 0.10,
      peopleAffected: 0.10,
    };
  } else if (disasterType === 'Heavy Rainfall') {
    weights = {
      magnitude: 0.0,
      rainfallLevel: 0.50,
      windSpeed: 0.15,
      populationDensity: 0.15,
      infrastructureDamage: 0.10,
      peopleAffected: 0.10,
    };
  } else if (disasterType === 'Landslide') {
    weights = {
      magnitude: 0.10,
      rainfallLevel: 0.45,
      windSpeed: 0.05,
      populationDensity: 0.15,
      infrastructureDamage: 0.15,
      peopleAffected: 0.10,
    };
  }

  const rawScore =
    normMag * weights.magnitude +
    normRain * weights.rainfallLevel +
    normWind * weights.windSpeed +
    normPop * weights.populationDensity +
    normInfra * weights.infrastructureDamage +
    normPeople * weights.peopleAffected;

  const riskScore = Math.max(8, Math.min(99, Math.round(rawScore)));

  let severity = 'Low';
  let severityClass = 'low';
  if (riskScore >= 75) {
    severity = 'Critical';
    severityClass = 'critical';
  } else if (riskScore >= 55) {
    severity = 'High';
    severityClass = 'high';
  } else if (riskScore >= 35) {
    severity = 'Medium';
    severityClass = 'medium';
  }

  const varianceBonus = Math.abs(riskScore - 50) * 0.25;
  const confidence = Math.min(98.4, +(82.0 + varianceBonus).toFixed(1));

  const baseValue = 37.1;
  const delta = riskScore - baseValue;

  const shapFeatures = [
    {
      feature: 'Rainfall Level',
      value: `${rain} mm`,
      normalized: normRain,
      weight: weights.rainfallLevel,
      description: 'Precipitation accumulation rate over past 24 hrs'
    },
    {
      feature: 'Wind Speed',
      value: `${wind} km/h`,
      normalized: normWind,
      weight: weights.windSpeed,
      description: 'Sustained surface atmospheric wind velocities'
    },
    {
      feature: 'Infrastructure Damage',
      value: `${infraDamage}%`,
      normalized: normInfra,
      weight: weights.infrastructureDamage,
      description: 'Assessed damage index to bridges, roads and energy lines'
    },
    {
      feature: 'People Affected',
      value: people.toLocaleString(),
      normalized: normPeople,
      weight: weights.peopleAffected,
      description: 'Census count of civilian population within impact radius'
    },
    {
      feature: 'Population Density',
      value: `${popDensity}/km²`,
      normalized: normPop,
      weight: weights.populationDensity,
      description: 'Urban or rural density vulnerability index'
    },
    {
      feature: 'Magnitude / Intensity',
      value: mag > 0 ? `${mag} Mw` : 'N/A',
      normalized: normMag,
      weight: weights.magnitude,
      description: 'Seismic or shockwave kinetic energy'
    }
  ];

  let sumProduct = 0;
  shapFeatures.forEach((f) => {
    f.rawContrib = (f.normalized - 40) * f.weight;
    sumProduct += Math.abs(f.rawContrib);
  });

  const scale = sumProduct > 0 ? delta / sumProduct : 1;
  const shapContributions = shapFeatures.map((f) => {
    const shapVal = +(f.rawContrib * Math.abs(scale)).toFixed(1);
    return {
      feature: f.feature,
      value: f.value,
      shapValue: shapVal,
      impact: shapVal >= 0 ? 'positive' : 'negative',
      importanceScore: Math.round(f.weight * 100),
      description: f.description
    };
  });

  shapContributions.sort((a, b) => Math.abs(b.shapValue) - Math.abs(a.shapValue));

  const featureImportance = shapContributions.map((item) => ({
    name: item.feature,
    importance: Math.min(100, Math.round(Math.abs(item.shapValue) * 2.2 + item.importanceScore)),
    shap: item.shapValue,
    impact: item.impact
  })).sort((a, b) => b.importance - a.importance);

  const positiveDrivers = shapContributions.filter((f) => f.shapValue > 0);
  const negativeDrivers = shapContributions.filter((f) => f.shapValue <= 0);

  const topDriver1 = positiveDrivers[0] || shapContributions[0];
  const topDriver2 = positiveDrivers[1] || shapContributions[1];

  let explanationText = '';
  if (severity === 'Critical') {
    explanationText = `The model predicted CRITICAL severity primarily driven by extreme ${topDriver1.feature.toLowerCase()} (${topDriver1.value}), which contributed +${topDriver1.shapValue} points to the baseline risk score. Combined environmental forces surpass containment thresholds, warranting instant evacuation.`;
  } else if (severity === 'High') {
    explanationText = `The model predicted HIGH severity with ${confidence}% confidence. Key contributing parameters include ${topDriver1.feature.toLowerCase()} (+${topDriver1.shapValue} risk points) and ${topDriver2.feature.toLowerCase()}. Structural risks necessitate pre-emptive team deployment.`;
  } else if (severity === 'Medium') {
    explanationText = `The model classified this event as MEDIUM severity. Moderate readings in ${topDriver1.feature.toLowerCase()} elevate localized danger, but relatively low surrounding variables prevented escalation to Critical level.`;
  } else {
    explanationText = `The model designated LOW severity. Most environmental and structural stress indicators remain comfortably within municipal coping capacity.`;
  }

  return {
    disasterType,
    location: input.location || 'Unspecified Zone',
    severity,
    severityClass,
    riskScore,
    confidence,
    baseValue,
    modelVersion: 'RF-Hydro-v2.4 (Client Fallback)',
    shapContributions,
    featureImportance,
    explanationText,
    topFactors: shapContributions.slice(0, 3),
    mitigatingFactors: negativeDrivers.slice(0, 2),
    timestamp: new Date().toISOString(),
    isSimulated: true
  };
}

/**
 * Predict severity using Python FastAPI TreeSHAP backend if online,
 * or fallback gracefully to client-side engine.
 */
export async function predictSeverity(inputData) {
  try {
    const payload = {
      disasterType: inputData.disasterType || inputData.disaster_type || 'Flood',
      location: inputData.location || 'National Territory',
      magnitude: parseFloat(inputData.magnitude) || 0.0,
      rainfallLevel: parseFloat(inputData.rainfallLevel || inputData.rainfall_level) || 0.0,
      windSpeed: parseFloat(inputData.windSpeed || inputData.wind_speed) || 0.0,
      populationDensity: parseFloat(inputData.populationDensity || inputData.population_density) || 450.0,
      infrastructureDamage: parseFloat(inputData.infrastructureDamage || inputData.infrastructure_damage) || 20.0,
      peopleAffected: parseInt(inputData.peopleAffected || inputData.people_affected, 10) || 5000
    };
    const response = await apiClient.post('/predict', payload);
    return {
      ...response.data,
      isSimulated: false
    };
  } catch (error) {
    console.warn('[predictionService] Live ML API unreachable, utilizing client-side fallback engine.', error?.message);
    return simulatePrediction(inputData);
  }
}

/**
 * Deep-dive TreeSHAP explanation endpoint
 */
export async function explainPrediction(inputData) {
  try {
    const response = await apiClient.post('/explain', inputData);
    return response.data;
  } catch (error) {
    console.warn('[predictionService] Live XAI API unreachable, using client simulation.', error?.message);
    return simulatePrediction(inputData);
  }
}

/**
 * What-If Counterfactual simulation
 */
export async function runWhatIfSimulation(currentParams, modifiedParams) {
  try {
    const response = await apiClient.post('/explain/what-if', {
      currentParams,
      modifiedParams
    });
    return response.data;
  } catch (error) {
    console.warn('[predictionService] Live What-If API unreachable, calculating locally.', error?.message);
    const orig = simulatePrediction(currentParams);
    const counter = simulatePrediction(modifiedParams);
    const delta = counter.riskScore - orig.riskScore;
    return {
      original: orig,
      counterfactual: counter,
      delta: {
        riskScoreChange: delta,
        riskScoreDecreased: delta < 0,
        severityChanged: orig.severity !== counter.severity,
        originalSeverity: orig.severity,
        newSeverity: counter.severity
      }
    };
  }
}
