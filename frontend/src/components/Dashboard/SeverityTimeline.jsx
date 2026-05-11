import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(17, 24, 39, 0.95)',
        border: '1px solid rgba(148, 163, 184, 0.2)',
        borderRadius: '8px',
        padding: '10px 14px',
        fontSize: '0.86rem'
      }}>
        <p style={{ color: '#94a3b8', marginBottom: 4 }}>{label}</p>
        <p style={{ color: '#f1f5f9' }}>
          <strong>{payload[0].value}</strong> events
        </p>
        {payload[1] && (
          <p style={{ color: '#f59e0b' }}>
            Avg Severity: <strong>{payload[1].value.toFixed(1)}</strong>
          </p>
        )}
      </div>
    );
  }
  return null;
};

export default function SeverityTimeline({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card">
        <div className="card-header"><h3>📈 Event Timeline</h3></div>
        <div className="card-body">
          <div className="empty-state"><span>No trend data available</span></div>
        </div>
      </div>
    );
  }

  const chartData = data.map(item => ({
    date: new Date(item._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    count: item.count,
    avgSeverity: item.avgSeverity
  }));

  return (
    <div className="card">
      <div className="card-header">
        <h3>📈 Disaster Event Timeline</h3>
      </div>
      <div className="card-body">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="eventGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="severityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#3b82f6"
              fill="url(#eventGradient)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="avgSeverity"
              stroke="#f59e0b"
              fill="url(#severityGradient)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
