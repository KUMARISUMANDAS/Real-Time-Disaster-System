import { MapPin, Clock } from 'lucide-react';

export default function RecentDisasters({ disasters }) {
  if (!disasters || disasters.length === 0) {
    return (
      <div className="card">
        <div className="card-header"><h3>📋 Recent Reports</h3></div>
        <div className="card-body">
          <div className="empty-state"><span>No recent disasters</span></div>
        </div>
      </div>
    );
  }

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const SeverityBar = ({ level }) => (
    <div className="severity-bar">
      {[1, 2, 3, 4, 5].map(i => (
        <div
          key={i}
          className={`sev-dot ${i <= level ? `filled s${level}` : ''}`}
        />
      ))}
    </div>
  );

  return (
    <div className="card">
      <div className="card-header">
        <h3>📋 Recent Disaster Reports</h3>
        <span style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
          Last 10 reports
        </span>
      </div>
      <div className="card-body" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="disasters-table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Category</th>
              <th>Severity</th>
              <th>Location</th>
              <th>Status</th>
              <th>Reported</th>
            </tr>
          </thead>
          <tbody>
            {disasters.slice(0, 10).map((disaster, idx) => (
              <tr key={disaster._id || idx}>
                <td style={{ color: 'var(--text-primary)', fontWeight: 500, maxWidth: 200 }}>
                  <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {disaster.title}
                  </div>
                </td>
                <td>
                  <span className={`badge badge-${disaster.category}`}>
                    {disaster.category}
                  </span>
                </td>
                <td>
                  <SeverityBar level={disaster.severity} />
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} />
                    <span style={{ whiteSpace: 'nowrap' }}>{disaster.location.name}</span>
                  </div>
                </td>
                <td>
                  <span className={`badge badge-${disaster.status}`}>
                    {disaster.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                    <Clock size={12} />
                    {formatTime(disaster.reportedAt)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
