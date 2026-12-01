import React from 'react';

interface PriorityBadgeProps {
  tier: 'Urgent' | 'High' | 'Medium' | 'Normal';
  score?: number;
  showPulse?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  tier,
  score,
  showPulse = true,
  size = 'md',
  className = ''
}) => {
  const isUrgent = tier === 'Urgent';
  const isHigh = tier === 'High';
  const isMedium = tier === 'Medium';
  const isNormal = tier === 'Normal';

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-semibold',
    lg: 'px-3.5 py-1.5 text-sm font-bold'
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5'
  };

  let colorClasses = '';
  let dotColor = '';
  let pingColor = '';

  if (isUrgent) {
    colorClasses = 'bg-rose-950 text-rose-200 border border-rose-500 shadow-xs';
    dotColor = 'bg-rose-500';
    pingColor = 'bg-rose-400';
  } else if (isHigh) {
    colorClasses = 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FCA5A5]/80 shadow-xs';
    dotColor = 'bg-[#EF4444]';
    pingColor = 'bg-[#EF4444]';
  } else if (isMedium) {
    colorClasses = 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]/80 shadow-xs';
    dotColor = 'bg-[#F59E0B]';
    pingColor = 'bg-[#F59E0B]';
  } else {
    colorClasses = 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]/80 shadow-xs';
    dotColor = 'bg-[#10B981]';
    pingColor = 'bg-[#10B981]';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full tracking-wide transition-all ${sizeClasses[size]} ${colorClasses} ${className}`}
    >
      <span className="relative flex items-center justify-center">
        {showPulse && (isUrgent || isHigh) && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pingColor}`}
          />
        )}
        <span className={`relative inline-flex rounded-full ${dotSizes[size]} ${dotColor}`} />
      </span>
      <span>{tier} Priority</span>
      {typeof score === 'number' && (
        <span className="font-mono opacity-80 pl-0.5 font-medium">({score})</span>
      )}
    </span>
  );
};

