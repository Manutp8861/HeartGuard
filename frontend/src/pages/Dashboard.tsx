import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Heart, Activity, Moon, Footprints, Droplets, Brain,
  RefreshCw, Wifi, WifiOff, LogOut, AlertTriangle, CheckCircle, Clock
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import {
  getLatestPrediction, getPredictionHistory, runPrediction,
  connectGoogleFit, syncGoogleFit, Prediction
} from '../api/predictions';
import RiskGauge from '../components/RiskGauge';
import MetricCard from '../components/MetricCard';

const Dashboard = () => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [history, setHistory] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    // Handle Google Fit OAuth callback
    if (searchParams.get('fit_connected') === 'true') {
      setSuccessMsg('Google Fit connected successfully!');
      refreshUser();
    }
    if (searchParams.get('fit_error')) {
      setError('Failed to connect Google Fit. Please try again.');
    }
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pred, hist] = await Promise.allSettled([
        getLatestPrediction(),
        getPredictionHistory(14),
      ]);
      if (pred.status === 'fulfilled') setPrediction(pred.value);
      if (hist.status === 'fulfilled') setHistory(hist.value.predictions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectFit = async () => {
    try {
      const { authUrl } = await connectGoogleFit();
      window.location.href = authUrl;
    } catch {
      setError('Failed to initiate Google Fit connection.');
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setError('');
    try {
      await syncGoogleFit();
      setSuccessMsg('Data synced from Google Fit!');
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleCheckNow = async () => {
    setPredicting(true);
    setError('');
    try {
      const result = await runPrediction();
      setPrediction(result);
      setSuccessMsg('Heart risk analysis complete!');
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Prediction failed.');
    } finally {
      setPredicting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const riskColor = {
    Low: 'text-green-600',
    Medium: 'text-yellow-600',
    High: 'text-red-600',
  };

  const severityBadge = (severity: string) => {
    const map: Record<string, string> = {
      low: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-red-100 text-red-700',
    };
    return map[severity] || 'bg-gray-100 text-gray-700';
  };

  const chartData = [...history].reverse().map((p, i) => ({
    name: new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: p.risk_score,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-red-500 p-1.5 rounded-lg">
              <Heart className="text-white" size={20} />
            </div>
            <span className="text-xl font-bold text-gray-800">HeartGuard</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-600 text-sm hidden sm:block">
              Hello, <strong>{user?.name}</strong>
            </span>
            {user?.google_fit_connected ? (
              <button
                onClick={handleSync}
                disabled={syncing}
                className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
              >
                <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
                {syncing ? 'Syncing...' : 'Sync Google Fit'}
              </button>
            ) : (
              <button
                onClick={handleConnectFit}
                className="flex items-center gap-1.5 bg-green-50 text-green-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors"
              >
                <Wifi size={14} />
                Connect Fit
              </button>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 px-2 py-1.5 rounded-lg text-sm"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Alerts */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-600 p-4 rounded-xl border border-red-200">
            <AlertTriangle size={18} />
            <span>{error}</span>
            <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600">✕</button>
          </div>
        )}
        {successMsg && (
          <div className="flex items-center gap-2 bg-green-50 text-green-600 p-4 rounded-xl border border-green-200">
            <CheckCircle size={18} />
            <span>{successMsg}</span>
            <button onClick={() => setSuccessMsg('')} className="ml-auto text-green-400 hover:text-green-600">✕</button>
          </div>
        )}

        {/* Data source info banner */}
        {!user?.google_fit_connected && !prediction && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-5">
            <div className="flex items-start gap-3">
              <WifiOff className="text-blue-500 mt-1" size={24} />
              <div className="flex-1">
                <p className="font-semibold text-blue-800 mb-2">Connect Your Wearable Data</p>
                <p className="text-blue-600 text-sm mb-3">
                  <strong>Recommended:</strong> Use the HeartGuard Android app with Health Connect for direct wearable access.
                </p>
                <p className="text-blue-600 text-sm mb-3">
                  <strong>Alternative:</strong> Connect Google Fit (web-based, works on any device).
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={handleConnectFit}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
                  >
                    Connect Google Fit (Optional)
                  </button>
                  <a
                    href="https://github.com/anbunathanr/ai-heart-risk-analysis/tree/main/android-app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-600 transition-colors"
                  >
                    Get Android App
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main prediction card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Heart Risk Analysis</h2>
              {prediction && (
                <p className="text-gray-400 text-sm flex items-center gap-1 mt-1">
                  <Clock size={12} />
                  Last checked: {new Date(prediction.created_at).toLocaleString()}
                </p>
              )}
            </div>
            <button
              onClick={handleCheckNow}
              disabled={predicting || loading}
              className="flex items-center gap-2 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white px-5 py-2.5 rounded-xl font-semibold transition-colors"
            >
              <Heart size={16} className={predicting ? 'animate-pulse' : ''} />
              {predicting ? 'Analyzing...' : 'Check Now'}
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-200 border-t-red-500" />
            </div>
          ) : prediction ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Gauge */}
              <div className="flex flex-col items-center justify-center">
                <RiskGauge
                  score={prediction.risk_score}
                  riskLevel={prediction.risk_level as 'Low' | 'Medium' | 'High'}
                />
                <p className="text-gray-500 text-sm mt-3 text-center">
                  Confidence: {(prediction.confidence * 100).toFixed(1)}%
                </p>
              </div>

              {/* Probabilities */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-700">Risk Breakdown</h3>
                {(['Low', 'Medium', 'High'] as const).map((level) => (
                  <div key={level}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className={riskColor[level]}>{level}</span>
                      <span className="text-gray-500">
                        {((prediction.probabilities[level] || 0) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          level === 'Low' ? 'bg-green-400' :
                          level === 'Medium' ? 'bg-yellow-400' : 'bg-red-400'
                        }`}
                        style={{ width: `${(prediction.probabilities[level] || 0) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}

                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">{prediction.recommendation}</p>
                </div>
              </div>

              {/* Contributing factors */}
              <div>
                <h3 className="font-semibold text-gray-700 mb-3">Contributing Factors</h3>
                <div className="space-y-2">
                  {prediction.contributing_factors.map((f, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-0.5 ${severityBadge(f.severity)}`}>
                        {f.severity}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{f.factor}</p>
                        <p className="text-xs text-gray-400">{f.value} · Normal: {f.normal}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <Heart size={48} className="mx-auto mb-3 opacity-30" />
              <p>No prediction data yet.</p>
              <p className="text-sm">Connect Google Fit and click "Check Now" to get your first analysis.</p>
            </div>
          )}
        </div>

        {/* Metrics grid */}
        {prediction && (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-3">Latest Health Metrics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <MetricCard
                icon={Heart}
                label="Resting HR"
                value={prediction.resting_heart_rate ? Math.round(prediction.resting_heart_rate) : null}
                unit="bpm"
                normal="60-80 bpm"
                color="bg-red-400"
              />
              <MetricCard
                icon={Activity}
                label="HRV"
                value={prediction.hrv ? Math.round(prediction.hrv) : null}
                unit="ms"
                normal="> 40 ms"
                color="bg-purple-400"
              />
              <MetricCard
                icon={Droplets}
                label="SpO2"
                value={prediction.spo2 ? prediction.spo2.toFixed(1) : null}
                unit="%"
                normal="97-100%"
                color="bg-blue-400"
              />
              <MetricCard
                icon={Moon}
                label="Sleep"
                value={prediction.sleep_hours ? prediction.sleep_hours.toFixed(1) : null}
                unit="hrs"
                normal="7-9 hrs"
                color="bg-indigo-400"
              />
              <MetricCard
                icon={Footprints}
                label="Steps"
                value={prediction.daily_steps ? prediction.daily_steps.toLocaleString() : null}
                unit="steps"
                normal="> 7,500"
                color="bg-green-400"
              />
              <MetricCard
                icon={Brain}
                label="Stress"
                value={prediction.stress_score ? Math.round(prediction.stress_score) : null}
                unit="/100"
                normal="< 40"
                color="bg-orange-400"
              />
              <MetricCard
                icon={Moon}
                label="Sleep Quality"
                value={prediction.sleep_quality ? Math.round(prediction.sleep_quality) : null}
                unit="/100"
                normal="> 70"
                color="bg-teal-400"
              />
              <MetricCard
                icon={Activity}
                label="Max HR"
                value={prediction.max_heart_rate ? Math.round(prediction.max_heart_rate) : null}
                unit="bpm"
                normal="< 220-age"
                color="bg-pink-400"
              />
            </div>
          </div>
        )}

        {/* Risk trend chart */}
        {chartData.length > 1 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Risk Score Trend</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{ fill: '#ef4444', r: 4 }}
                  name="Risk Score"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
