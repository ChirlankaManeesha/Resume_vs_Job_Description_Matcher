import React from 'react';

interface ScoreGaugeProps {
  score: number;
  classification: string;
  size?: number;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score, classification, size = 180 }) => {
  const strokeWidth = 14;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  // Determine color scheme based on score
  let color = '#3b82f6';
  let glowColor = 'rgba(59, 130, 246, 0.4)';
  if (score >= 90) {
    color = '#10b981';
    glowColor = 'rgba(16, 185, 129, 0.4)';
  } else if (score >= 75) {
    color = '#38bdf8';
    glowColor = 'rgba(56, 189, 248, 0.4)';
  } else if (score >= 60) {
    color = '#f59e0b';
    glowColor = 'rgba(245, 158, 11, 0.4)';
  } else if (score >= 40) {
    color = '#fb923c';
    glowColor = 'rgba(251, 146, 60, 0.4)';
  } else {
    color = '#ef4444';
    glowColor = 'rgba(239, 68, 68, 0.4)';
  }

  return (
    <div className="gauge-container">
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} className="gauge-svg">
          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            strokeWidth={strokeWidth}
            fill="transparent"
            className="gauge-bg"
          />
          {/* Animated progress arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            stroke={color}
            style={{ filter: `drop-shadow(0 0 10px ${glowColor})` }}
            className="gauge-fill"
          />
        </svg>

        {/* Center Text */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}>
          <div className="gauge-value" style={{ color: color }}>
            {score}%
          </div>
        </div>
      </div>

      <div className="gauge-label" style={{ color: color }}>
        {classification}
      </div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
        Weighted NLP & Semantic Compatibility
      </div>
    </div>
  );
};
