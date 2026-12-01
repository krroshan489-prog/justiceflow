import React from 'react';

interface ScoreGaugeProps {
  score: number;
  tier: 'Urgent' | 'High' | 'Medium' | 'Normal';
  size?: number;
  strokeWidth?: number;
  showDetails?: boolean;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  tier,
  size = 140,
  strokeWidth = 12,
  showDetails = true
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let strokeColor = '#10B981'; // Normal
  let glowColor = 'rgba(16, 185, 129, 0.2)';
  let textColor = 'text-urgency-normal-text';

  if (tier === 'Urgent') {
    strokeColor = '#F43F5E';
    glowColor = 'rgba(244, 63, 94, 0.3)';
    textColor = 'text-rose-700';
  } else if (tier === 'High') {
    strokeColor = '#EF4444';
    glowColor = 'rgba(239, 68, 68, 0.25)';
    textColor = 'text-urgency-high-text';
  } else if (tier === 'Medium') {
    strokeColor = '#F59E0B';
    glowColor = 'rgba(245, 158, 11, 0.25)';
    textColor = 'text-urgency-medium-text';
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="transform -rotate-90 filter"
          style={{ filter: `drop-shadow(0 4px 12px ${glowColor})` }}
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeLinecap="round"
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-3xl font-extrabold tracking-tight text-court-900">
            {score}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-court-500">
            / 100 PTS
          </span>
        </div>
      </div>

      {showDetails && (
        <div className="mt-3 text-center">
          <span className={`text-xs font-bold uppercase tracking-widest ${textColor}`}>
            {tier} Priority
          </span>
          <p className="text-[11px] text-court-500 mt-0.5">Objective AI Triage Score</p>
        </div>
      )}
    </div>
  );
};

