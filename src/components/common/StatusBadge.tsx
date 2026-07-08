import React from 'react';

type BadgeVariant = 'Paid' | 'Pending' | 'Overdue' | 'Confirmed' | 'Cancelled' | 'Waiting' | 'Checked In' | 'Priority'
  | 'Stable' | 'Critical' | 'Observing' | 'Discharged' | 'Available' | 'Off Duty'
  | 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expiring Soon'
  | 'STAT' | 'Urgent' | 'Routine' | 'CRITICAL HIGH' | 'NORMAL' | 'In Progress' | 'Queued' | 'Ready';

interface StatusBadgeProps {
  status: string;
  dot?: boolean;
}

const variantStyles: Record<string, string> = {
  'Paid': 'bg-green-100 text-green-700',
  'Confirmed': 'bg-green-100 text-green-700',
  'Available': 'bg-green-100 text-green-700',
  'Stable': 'bg-green-100 text-green-700',
  'In Stock': 'bg-green-100 text-green-700',
  'Queued': 'bg-green-100 text-green-700',
  'NORMAL': 'bg-green-100 text-green-700',

  'Pending': 'bg-yellow-100 text-yellow-700',
  'Waiting': 'bg-purple-100 text-purple-700',
  'Low Stock': 'bg-yellow-100 text-yellow-700',
  'Expiring Soon': 'bg-purple-100 text-purple-700',
  'Urgent': 'bg-yellow-100 text-yellow-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  'Observing': 'bg-gray-100 text-gray-600',
  'Ready': 'bg-blue-100 text-blue-700',

  'Overdue': 'bg-red-100 text-red-700',
  'Cancelled': 'bg-red-100 text-red-700',
  'Critical': 'bg-red-100 text-red-700',
  'CRITICAL HIGH': 'bg-red-100 text-red-700',
  'STAT': 'bg-red-100 text-red-700',
  'Out of Stock': 'bg-gray-100 text-gray-600',

  'Checked In': 'bg-green-100 text-green-700',
  'Priority': 'bg-red-100 text-red-700',
  'Off Duty': 'bg-gray-100 text-gray-600',
  'Discharged': 'bg-gray-100 text-gray-500',
  'Routine': 'bg-gray-100 text-gray-600',
};

const dotColors: Record<string, string> = {
  'Confirmed': 'bg-green-500',
  'Paid': 'bg-green-500',
  'Stable': 'bg-green-500',
  'Available': 'bg-green-500',
  'In Progress': 'bg-blue-500',
  'Pending': 'bg-yellow-500',
  'Overdue': 'bg-red-500',
  'Critical': 'bg-red-500',
  'Cancelled': 'bg-red-500',
  'Observing': 'bg-gray-500',
  'Discharged': 'bg-gray-400',
  'Queued': 'bg-green-500',
  'Ready': 'bg-blue-500',
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, dot = false }) => {
  const style = variantStyles[status] ?? 'bg-gray-100 text-gray-600';
  const dotColor = dotColors[status] ?? 'bg-gray-400';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${style}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></span>}
      {status}
    </span>
  );
};

export default StatusBadge;
