import React from 'react';

/**
 * Clean SVG Trend Chart for semester CGPA progression.
 */
export default function TrendChart({ data = [], height = 180 }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-[#52525B] text-xs">
        No academic history points recorded yet.
      </div>
    );
  }

  const sorted = [...data].sort((a, b) => a.semester - b.semester);
  const paddingX = 40;
  const paddingY = 24;
  const width = 500;

  const cgpaValues = sorted.map((d) => parseFloat(d.cgpa));
  const minCgpa = Math.max(0, Math.floor((Math.min(...cgpaValues) - 0.5) * 2) / 2);
  const maxCgpa = Math.min(10, Math.ceil((Math.max(...cgpaValues) + 0.5) * 2) / 2);
  const range = maxCgpa - minCgpa || 1;

  const getX = (index) => {
    if (sorted.length === 1) return width / 2;
    return paddingX + (index * (width - 2 * paddingX)) / (sorted.length - 1);
  };

  const getY = (val) => {
    const norm = (val - minCgpa) / range;
    return height - paddingY - norm * (height - 2 * paddingY);
  };

  const points = sorted.map((d, i) => ({
    x: getX(i),
    y: getY(parseFloat(d.cgpa)),
    sem: d.semester,
    cgpa: parseFloat(d.cgpa).toFixed(2),
    att: d.attendance,
  }));

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="cgpaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid guidelines */}
        {[minCgpa, (minCgpa + maxCgpa) / 2, maxCgpa].map((tick, i) => {
          const y = getY(tick);
          return (
            <g key={i}>
              <line
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="#E4E4E7"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={paddingX - 8}
                y={y + 3}
                fill="#52525B"
                fontSize="10"
                fontFamily="monospace"
                textAnchor="end"
              >
                {tick.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={areaD} fill="url(#cgpaGradient)" />

        {/* Trend line */}
        <path
          d={pathD}
          fill="none"
          stroke="#1E3A8A"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4"
              fill="#FFFFFF"
              stroke="#1E3A8A"
              strokeWidth="2.25"
            />
            <text
              x={p.x}
              y={p.y - 10}
              fill="#18181B"
              fontSize="11"
              fontWeight="600"
              fontFamily="monospace"
              textAnchor="middle"
            >
              {p.cgpa}
            </text>
            <text
              x={p.x}
              y={height - 6}
              fill="#52525B"
              fontSize="10"
              fontWeight="500"
              textAnchor="middle"
            >
              Sem {p.sem}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
