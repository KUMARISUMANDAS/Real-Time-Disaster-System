import { useState, useEffect } from 'react';
import { fetchAlerts, markAlertRead, markAllAlertsRead } from '../api';
import { AlertTriangle, Clock, MapPin, CheckCheck, Radio } from 'lucide-react';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    loadAlerts();
  }, [filter]);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const params = { limit: 100 };
      if (filter) params.severity = filter;
      const res = await fetchAlerts(params);
      setAlerts(res.data);
    } catch (err) {
      console.error('Failed to load alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markAlertRead(id);
      setAlerts(prev => prev.map(a => a._id === id ? { ...a, isRead: true } : a));
    } catch (err) {
      console.error('Failed to mark alert as read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAlertsRead();
      setAlerts(prev => prev.map(a => ({ ...a, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const formatTime = (dateStr) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const unreadCount = alerts.filter(a => !a.isRead).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>🔔 Alerts Center</h2>
          <p>{unreadCount} unread alerts requiring attention</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {unreadCount > 0 && (
            <button className="btn-mark-read" onClick={handleMarkAllRead} style={{ padding: '8px 16px', fontSize: '0.86rem' }}>
              <CheckCheck size={14} style={{ marginRight: 4 }} />
              Mark All Read
            </button>
          )}
        </div>
      </div>

      <div className="filters-bar">
        <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Severities</option>
          <option value="critical">🔴 Critical</option>
          <option value="high">🟠 High</option>
          <option value="medium">🟡 Medium</option>
          <option value="low">🟢 Low</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <span>Loading alerts...</span>
        </div>
      ) : alerts.length === 0 ? (
        <div className="empty-state">
          <span style={{ fontSize: '2rem' }}>✅</span>
          <h3>No alerts</h3>
          <p>All clear! No alerts match your current filter.</p>
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map((alert, idx) => (
            <div key={alert._id || idx} className={`alert-card ${alert.severity} ${!alert.isRead ? 'unread' : ''} animate-in`}>
              <div className="alert-icon-wrapper">
                <AlertTriangle size={20} />
              </div>

              <div className="alert-body">
                <h4>{alert.title}</h4>
                <p>{alert.message}</p>
                <div className="alert-footer">
                  <span className={`badge badge-${alert.severity}`}>{alert.severity}</span>
                  {alert.category && (
                    <span className={`badge badge-${alert.category}`}>{alert.category}</span>
                  )}
                  <span><Radio size={12} /> {alert.source}</span>
                  {alert.location?.name && (
                    <span><MapPin size={12} /> {alert.location.name}</span>
                  )}
                  <span><Clock size={12} /> {formatTime(alert.createdAt)}</span>
                </div>
              </div>

              <div className="alert-actions">
                {!alert.isRead && (
                  <button className="btn-mark-read" onClick={() => handleMarkRead(alert._id)}>
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
