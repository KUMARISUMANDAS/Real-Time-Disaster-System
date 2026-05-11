import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const CATEGORY_COLORS = {
  earthquake: '#ef4444',
  flood: '#3b82f6',
  wildfire: '#f97316',
  hurricane: '#8b5cf6',
  tornado: '#6366f1',
  tsunami: '#06b6d4',
  pandemic: '#ec4899',
  industrial: '#f59e0b',
  drought: '#d97706',
  volcanic: '#dc2626',
  landslide: '#78716c',
  other: '#64748b'
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div style={{
        background: 'rgba(17, 24, 39, 0.95)',
        border: '1px solid rgba(148, 163, 184, 0.2)',
        borderRadius: '8px',
        padding: '10px 14px',
        fontSize: '0.86rem'
      }}>
        <p style={{ color: data.payload.color, fontWeight: 600, textTransform: 'capitalize' }}>
          {data.name}
        </p>
        <p style={{ color: '#94a3b8' }}>
          Count: <strong style={{ color: '#f1f5f9' }}>{data.value}</strong>
        </p>
        {data.payload.affected > 0 && (
          <p style={{ color: '#94a3b8' }}>
            Affected: <strong style={{ color: '#f1f5f9' }}>{data.payload.affected.toLocaleString()}</strong>
          </p>
        )}
      </div>
    );
  }
  return null;
};

export default function CategoryChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h3>📊 By Category</h3>
        </div>
        <div className="card-body">
          <div className="empty-state"><span>No data available</span></div>
        </div>
      </div>
    );
  }

  const chartData = data.map(item => ({
    name: item._id,
    value: item.count,
    affected: item.affected || 0,
    color: CATEGORY_COLORS[item._id] || '#64748b'
  }));

  return (
    <div className="card">
      <div className="card-header">
        <h3>📊 Disasters by Category</h3>
      </div>
      <div className="card-body">
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value) => (
                <span style={{ color: '#94a3b8', fontSize: '0.71rem', textTransform: 'capitalize' }}>
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
