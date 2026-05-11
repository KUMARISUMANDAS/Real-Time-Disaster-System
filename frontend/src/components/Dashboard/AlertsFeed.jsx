export default function AlertsFeed({ alerts }) {
  if (!alerts || alerts.length === 0) {
    return (
      <div className="card" style={{ height: '100%' }}>
        <div className="card-header">
          <h3>🔔 Live Alerts Feed</h3>
        </div>
        <div className="card-body">
          <div className="empty-state">
            <span>No alerts to display</span>
          </div>
        </div>
      </div>
    );
  }

  const formatTimeAgo = (dateStr) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="card" style={{ height: '100%' }}>
      <div className="card-header">
        <h3>🔔 Live Alerts Feed</h3>
        <span style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
          {alerts.filter(a => !a.isRead).length} unread
        </span>
      </div>
      <div className="card-body" style={{ padding: '12px' }}>
        <div className="alerts-feed">
          {alerts.slice(0, 15).map((alert, idx) => (
            <div
              key={alert._id || idx}
              className={`alert-item ${alert.severity} ${!alert.isRead ? 'unread' : ''}`}
            >
              <div className="alert-severity-dot"></div>
              <div className="alert-content">
                <div className="alert-title">{alert.title}</div>
                <div className="alert-message">{alert.message}</div>
                <div className="alert-time">
                  {alert.source} • {formatTimeAgo(alert.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
