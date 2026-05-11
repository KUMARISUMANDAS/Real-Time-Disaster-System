import { useState, useEffect } from 'react';
import { fetchStats } from '../api';
import CategoryChart from '../components/Dashboard/CategoryChart';
import SourcesBreakdown from '../components/Dashboard/SourcesBreakdown';
import SeverityTimeline from '../components/Dashboard/SeverityTimeline';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const SEVERITY_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#f97316', '#ef4444'];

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
        <p style={{ color: '#f1f5f9', fontWeight: 600 }}>Severity {label}</p>
        <p style={{ color: '#94a3b8' }}>
          Count: <strong style={{ color: '#f1f5f9' }}>{payload[0].value}</strong>
        </p>
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchStats();
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-spinner"></div>
        <span>Loading analytics...</span>
      </div>
    );
  }

  const severityData = stats?.severityBreakdown?.map(item => ({
    name: `Level ${item._id}`,
    value: item.count,
    severity: item._id
  })) || [];

  const statusData = [
    { name: 'Active', value: stats?.overview?.activeDisasters || 0, color: '#ef4444' },
    { name: 'Monitoring', value: stats?.overview?.monitoringDisasters || 0, color: '#f59e0b' },
    { name: 'Resolved', value: stats?.overview?.resolvedDisasters || 0, color: '#10b981' }
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>📊 Analytics & Trends</h2>
          <p>Deep insights into disaster patterns and response metrics</p>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="full-width">
          <SeverityTimeline data={stats?.dailyTrend} />
        </div>

        <CategoryChart data={stats?.categoryBreakdown} />
        <SourcesBreakdown data={stats?.sourceBreakdown} />

        <div className="card">
          <div className="card-header">
            <h3>📊 Severity Distribution</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {severityData.map((entry, index) => (
                    <Cell key={index} fill={SEVERITY_COLORS[entry.severity - 1] || '#64748b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>📋 Status Overview</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={statusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 13 }} tickLine={false} axisLine={false} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {statusData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card full-width">
          <div className="card-header">
            <h3>📊 Key Metrics Summary</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
              {[
                { label: 'Total Events', value: stats?.overview?.totalDisasters || 0, color: 'var(--accent-blue)' },
                { label: 'Active Events', value: stats?.overview?.activeDisasters || 0, color: 'var(--accent-red)' },
                { label: 'People Affected', value: (stats?.overview?.totalAffected || 0).toLocaleString(), color: 'var(--accent-purple)' },
                { label: 'Critical Alerts', value: stats?.overview?.criticalAlerts || 0, color: 'var(--accent-yellow)' },
                { label: 'Monitoring', value: stats?.overview?.monitoringDisasters || 0, color: 'var(--accent-orange)' },
                { label: 'Resolved', value: stats?.overview?.resolvedDisasters || 0, color: 'var(--accent-green)' }
              ].map((metric, idx) => (
                <div key={idx} style={{
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px 20px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)', marginBottom: 4 }}>{metric.label}</div>
                  <div style={{ fontSize: '1.71rem', fontWeight: 800, color: metric.color }}>{metric.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
