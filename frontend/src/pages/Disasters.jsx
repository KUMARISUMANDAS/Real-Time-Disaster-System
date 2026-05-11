import { useState, useEffect } from 'react';
import { fetchDisasters } from '../api';
import { MapPin, Clock, Users, ExternalLink, Search } from 'lucide-react';

const CATEGORY_ICONS = {
  earthquake: '🔴',
  flood: '🌊',
  wildfire: '🔥',
  hurricane: '🌀',
  tornado: '🌪️',
  tsunami: '🌊',
  pandemic: '🦠',
  industrial: '🏭',
  drought: '☀️',
  volcanic: '🌋',
  landslide: '⛰️',
  other: '⚠️'
};

export default function Disasters() {
  const [disasters, setDisasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    severity: '',
    search: ''
  });

  useEffect(() => {
    loadDisasters();
  }, [filters.category, filters.status, filters.severity]);

  const loadDisasters = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;
      if (filters.severity) params.severity = filters.severity;
      if (filters.search) params.search = filters.search;
      const res = await fetchDisasters(params);
      setDisasters(res.data);
    } catch (err) {
      console.error('Failed to load disasters:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadDisasters();
  };

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const SeverityBar = ({ level }) => (
    <div className="severity-bar">
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className={`sev-dot ${i <= level ? `filled s${level}` : ''}`} />
      ))}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>🌍 Disaster Reports</h2>
          <p>Real-time disaster data from multiple sources worldwide</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="badge badge-active">{disasters.filter(d => d.status === 'active').length} Active</span>
          <span className="badge badge-monitoring">{disasters.filter(d => d.status === 'monitoring').length} Monitoring</span>
          <span className="badge badge-resolved">{disasters.filter(d => d.status === 'resolved').length} Resolved</span>
        </div>
      </div>

      <div className="filters-bar">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="search-input"
              placeholder="Search disasters..."
              value={filters.search}
              onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
              style={{ paddingLeft: 32 }}
            />
          </div>
        </form>

        <select className="filter-select" value={filters.category} onChange={(e) => setFilters(f => ({ ...f, category: e.target.value }))}>
          <option value="">All Categories</option>
          {Object.keys(CATEGORY_ICONS).map(cat => (
            <option key={cat} value={cat}>{CATEGORY_ICONS[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
          ))}
        </select>

        <select className="filter-select" value={filters.status} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="">All Statuses</option>
          <option value="active">🔴 Active</option>
          <option value="monitoring">🟡 Monitoring</option>
          <option value="resolved">🟢 Resolved</option>
        </select>

        <select className="filter-select" value={filters.severity} onChange={(e) => setFilters(f => ({ ...f, severity: e.target.value }))}>
          <option value="">All Severities</option>
          <option value="5">⬛ Critical (5)</option>
          <option value="4">🟥 High (4)</option>
          <option value="3">🟧 Medium (3)</option>
          <option value="2">🟦 Low (2)</option>
          <option value="1">🟩 Minimal (1)</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <span>Loading disasters...</span>
        </div>
      ) : disasters.length === 0 ? (
        <div className="empty-state">
          <span style={{ fontSize: '2rem' }}>🔍</span>
          <h3>No disasters found</h3>
          <p>Try adjusting your filters</p>
        </div>
      ) : (
        <div className="disaster-list">
          {disasters.map((disaster, idx) => (
            <div key={disaster._id || idx} className="disaster-card animate-in">
              <div
                className="disaster-category-icon"
                style={{
                  background: `var(--cat-${disaster.category})15`,
                  fontSize: '1.5rem'
                }}
              >
                {CATEGORY_ICONS[disaster.category] || '⚠️'}
              </div>

              <div className="disaster-details">
                <div className="disaster-title">{disaster.title}</div>
                <div className="disaster-desc">{disaster.description}</div>
                <div className="disaster-meta">
                  <span className={`badge badge-${disaster.category}`}>{disaster.category}</span>
                  <span className="meta-item"><MapPin size={12} /> {disaster.location.name}</span>
                  <span className="meta-item"><Clock size={12} /> {formatTime(disaster.reportedAt)}</span>
                  <span className="meta-item"><Users size={12} /> {(disaster.affectedCount || 0).toLocaleString()} affected</span>
                  <span className="meta-item">📡 {disaster.source}</span>
                </div>
              </div>

              <div className="disaster-stats">
                <span className={`badge badge-${disaster.status}`}>{disaster.status}</span>
                <SeverityBar level={disaster.severity} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
