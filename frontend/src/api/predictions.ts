import client from './client';

export interface ContributingFactor {
  factor: string;
  value: string;
  normal: string;
  severity: 'low' | 'medium' | 'high';
}

export interface Prediction {
  id: string;
  risk_level: 'Low' | 'Medium' | 'High';
  risk_score: number;
  confidence: number;
  probabilities: { Low: number; Medium: number; High: number };
  contributing_factors: ContributingFactor[];
  recommendation: string;
  created_at: string;
  resting_heart_rate?: number;
  max_heart_rate?: number;
  hrv?: number;
  spo2?: number;
  sleep_hours?: number;
  sleep_quality?: number;
  daily_steps?: number;
  stress_score?: number;
}

export interface PredictionStats {
  total_predictions: string;
  low_count: string;
  medium_count: string;
  high_count: string;
  avg_risk_score: string;
  last_checked: string;
}

export const getLatestPrediction = async (): Promise<Prediction> => {
  const res = await client.get('/api/predictions/latest');
  return res.data;
};

export const getPredictionHistory = async (limit = 30): Promise<{ predictions: Prediction[]; total: number }> => {
  const res = await client.get(`/api/predictions/history?limit=${limit}`);
  return res.data;
};

export const runPrediction = async (): Promise<Prediction> => {
  const res = await client.post('/api/predictions/run');
  return res.data;
};

export const getPredictionStats = async (): Promise<PredictionStats> => {
  const res = await client.get('/api/predictions/stats');
  return res.data;
};

export const connectGoogleFit = async (): Promise<{ authUrl: string }> => {
  const res = await client.get('/api/fit/connect');
  return res.data;
};

export const syncGoogleFit = async () => {
  const res = await client.post('/api/fit/sync');
  return res.data;
};
