import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number | null;
  unit: string;
  normal: string;
  color: string;
}

const MetricCard = ({ icon: Icon, label, value, unit, normal, color }: MetricCardProps) => {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-2">
        <div className={`p-1.5 rounded-lg ${color}`}>
          <Icon size={16} className="text-white" />
        </div>
        <span className="text-sm text-gray-500 font-medium">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-gray-800">
          {value !== null && value !== undefined ? value : '—'}
        </span>
        <span className="text-gray-400 text-sm">{unit}</span>
      </div>
      <p className="text-xs text-gray-400 mt-1">Normal: {normal}</p>
    </div>
  );
};

export default MetricCard;
