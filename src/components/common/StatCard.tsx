import React, { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: ReactNode;
  subValue?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  badge?: string;
  badgeType?: 'critical' | 'warning' | 'info';
  icon?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subValue,
  change,
  changeType = 'positive',
  badge,
  badgeType = 'info',
  icon,
  footer,
  className = '',
}) => {
  const badgeStyles = {
    critical: 'bg-red-100 text-red-600',
    warning: 'bg-yellow-100 text-yellow-600',
    info: 'bg-blue-100 text-blue-600',
  };

  return (
    <div className={`bg-white rounded-xl border border-gray-100 p-5 ${className}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {change && (
            <span className={`flex items-center gap-1 text-xs font-semibold ${
              changeType === 'positive' ? 'text-green-600' : changeType === 'negative' ? 'text-red-500' : 'text-gray-500'
            }`}>
              {changeType === 'positive' ? <TrendingUp className="w-3 h-3" /> : changeType === 'negative' ? <TrendingDown className="w-3 h-3" /> : null}
              {change}
            </span>
          )}
        </div>
        {badge && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${badgeStyles[badgeType]}`}>
            {badge}
          </span>
        )}
        {icon && <div className="text-gray-400">{icon}</div>}
      </div>

      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
      <div className="text-2xl font-bold text-gray-900 leading-tight">
        {value}
        {subValue && <span className="text-base font-normal text-gray-400 ml-1">{subValue}</span>}
      </div>

      {footer && <div className="mt-3">{footer}</div>}
    </div>
  );
};

export default StatCard;
