import React from 'react';

interface RiskGaugeProps {
  score: number;
  riskLevel: 'Low' | 'Medium' | 'High';
}

const RiskGauge = ({ score, riskLevel }: RiskGaugeProps) => {
  const colors = {
    Low: { bg: 'bg-green-100', text: 'text-green-600', ring: 'stroke-green-500', label: 'text-green-600' },
    Medium: { bg: 'bg-yellow-100', text: 'text-yellow-600', ring: 'stroke-yellow-500', label: 'text-yellow-600' },
    High: { bg: 'bg-red-100', text: 'text-red-600', ring: 'stroke-red-500', label: 'text-red-600' },
  };

  const c = colors[riskLevel];
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 180 180">
          {/* Background circle */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="12"
          />
          {/* Progress circle */}
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            className={c.ring}
            strokeWidth="12"
            strokeDasharray={`${progress} ${circumference}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold ${c.text}`}>{score}</span>
          <span className="text-gray-400 text-sm">/ 100</span>
        </div>
      </div>
      <div className={`mt-3 px-6 py-2 rounded-full ${c.bg}`}>
        <span className={`font-bold text-lg ${c.label}`}>{riskLevel} Risk</span>
      </div>
    </div>
  );
};

export default RiskGauge;
