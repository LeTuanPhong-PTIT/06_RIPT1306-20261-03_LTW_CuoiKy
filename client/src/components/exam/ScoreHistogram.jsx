export const ScoreHistogram = ({ distribution = [] }) => {
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  return (
    <div style={{ marginBottom: 28 }}>
      <div className="form-label" style={{ marginBottom: 12 }}>
        Phổ điểm
      </div>
      <svg viewBox="0 0 520 156" width="100%" height="156" role="img" aria-label="Biểu đồ phổ điểm">
        {[28, 68, 108].map((y) => (
          <line
            key={y}
            x1="12"
            y1={y}
            x2="508"
            y2={y}
            stroke="var(--border-color)"
            strokeWidth="1"
            strokeDasharray={y === 108 ? 'none' : '3 3'}
          />
        ))}
        {distribution.map((bucket, idx) => {
          const barHeight = bucket.count > 0 ? Math.max(6, Math.round((bucket.count / maxCount) * 80)) : 2;
          const x = 32 + idx * 96;
          const y = 108 - barHeight;
          return (
            <g key={bucket.label}>
              <rect
                x={x}
                y={y}
                width="52"
                height={barHeight}
                rx="4"
                fill="var(--accent)"
                opacity={bucket.count > 0 ? 0.88 : 0.18}
              />
              <text
                x={x + 26}
                y={y - 7}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill={bucket.count > 0 ? 'var(--text-primary)' : 'var(--text-muted)'}
              >
                {bucket.count}
              </text>
              <text x={x + 26} y="132" textAnchor="middle" fontSize="12" fill="var(--text-muted)">
                {bucket.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
