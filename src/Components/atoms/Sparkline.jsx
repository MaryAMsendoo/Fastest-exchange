import React from 'react';

// Simple sparkline component using SVG — no extra deps.
// data: array of numbers
export default function Sparkline({ data = [], width = 120, height = 36, strokeWidth = 2, strokeColor }) {
  if (!Array.isArray(data) || data.length === 0) {
    return <div style={{ width, height }} />;
  }

  const values = data.map((d) => Number(d || 0));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1 || 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });

  const pathData = points.reduce((acc, p, i) => (i === 0 ? `M ${p}` : `${acc} L ${p}`), '');

  // Decide color based on trend
  const trendUp = values[values.length - 1] >= values[0];
  const color = strokeColor || (trendUp ? '#16a34a' : '#ef4444');

  // Build area path for fill (go down to baseline at the end and back to start)
  const baselineY = height; // baseline at bottom
  const areaPath = `${pathData} L ${width},${baselineY} L 0,${baselineY} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="sparkline">
      <defs>
        <linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* area fill */}
      <path d={areaPath} fill="url(#sparkFill)" stroke="none" />
      {/* line stroke */}
      <path d={pathData} fill="none" stroke={color} strokeWidth={Math.max(strokeWidth, 2)} strokeLinecap="round" strokeLinejoin="round" />
      {/* last point with halo */}
      {values.length > 0 && (
        <g>
          <circle cx={points[points.length - 1].split(',')[0]} cy={points[points.length - 1].split(',')[1]} r={strokeWidth + 3} fill="rgba(255,255,255,0.6)" />
          <circle cx={points[points.length - 1].split(',')[0]} cy={points[points.length - 1].split(',')[1]} r={strokeWidth + 1} fill={color} />
        </g>
      )}
    </svg>
  );
}
