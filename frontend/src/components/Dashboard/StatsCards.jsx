import { AlertTriangle, Users, Bell, Radio } from 'lucide-react';

export default function StatsCards({ stats }) {
  if (!stats) return null;

  const cards = [
    {
      label: 'Active Disasters',
      value: stats.activeDisasters || 0,
      icon: AlertTriangle,
      color: 'red',
      change: `${stats.totalDisasters || 0} total recorded`,
      changeType: 'neutral'
    },
    {
      label: 'People Affected',
      value: formatNumber(stats.totalAffected || 0),
      icon: Users,
      color: 'blue',
      change: 'Across all active events',
      changeType: 'neutral'
    },
    {
      label: 'Active Alerts',
      value: stats.criticalAlerts || 0,
      icon: Bell,
      color: 'yellow',
      change: `${stats.unreadAlerts || 0} unread notifications`,
      changeType: stats.criticalAlerts > 0 ? 'up' : 'neutral'
    },
    {
      label: 'Data Sources',
      value: stats.dataSources || 4,
      icon: Radio,
      color: 'green',
      change: 'Real-time monitoring',
      changeType: 'neutral'
    }
  ];

  return (
    <div className="stats-grid">
      {cards.map((card, index) => (
        <div key={index} className={`stat-card ${card.color} animate-in`}>
          <div className="stat-icon">
            <card.icon size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-label">{card.label}</div>
            <div className="stat-value">{card.value}</div>
            <div className={`stat-change ${card.changeType}`}>
              {card.change}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}
