'use client';

import { Flag, AlertTriangle, CheckCircle } from 'lucide-react';

interface RedFlagBadgeProps {
  percentage: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function RedFlagBadge({ percentage, showLabel = true, size = 'md' }: RedFlagBadgeProps) {
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 20 : 16;

  if (percentage < 40) {
    return (
      <span className="red-flag-badge critical" title="Attendance is critically low (below 40%). Immediate action required.">
        <Flag size={iconSize} />
        {showLabel && <span>Red Flag</span>}
      </span>
    );
  }

  if (percentage < 60) {
    return (
      <span className="red-flag-badge warning" title="Attendance is in warning range (40-60%). Risk of falling below threshold.">
        <AlertTriangle size={iconSize} />
        {showLabel && <span>Warning</span>}
      </span>
    );
  }

  if (!showLabel) return null;

  return (
    <span className="red-flag-badge ok" title="Attendance is satisfactory.">
      <CheckCircle size={iconSize} />
      {showLabel && <span>OK</span>}
    </span>
  );
}
