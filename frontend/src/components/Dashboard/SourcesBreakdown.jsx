import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const SOURCE_COLORS = {
  government: '#3b82f6',
  news: '#f97316',
  social_media: '#8b5cf6',
  sensor: '#06b6d4',
  ngo: '#10b981'
};

const SOURCE_LABELS = {
  government: 'Government',
  news: 'News Media',
  social_media: 'Social Media',
  sensor: 'Sensors/IoT',
  ngo: 'NGO/International'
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
        <p style={{ color: data.payload.color, fontWeight: 600 }}>
          {SOURCE_LABELS[data.name] || data.name}
        </p>
        <p style={{ color: '#94a3b8' }}>
          Reports: <strong style={{ color: '#f1f5f9' }}>{data.value}</strong>
        </p>
      </div>
    );
  }
  return null;
};

export default function SourcesBreakdown({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card">
        <div className="card-header"><h3>📡 Data Sources</h3></div>
        <div className="card-body">
          <div className="empty-state"><span>No data available</span></div>
        </div>
      </div>
    );
  }

  const chartData = data.map(item => ({
    name: item._id,
    value: item.count,
    color: SOURCE_COLORS[item._id] || '#64748b'
  }));

  return (
    <div className="card">
      <div className="card-header">
        <h3>📡 Data Sources Breakdown</h3>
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
                <span style={{ color: '#94a3b8', fontSize: '0.71rem' }}>
                  {SOURCE_LABELS[value] || value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
