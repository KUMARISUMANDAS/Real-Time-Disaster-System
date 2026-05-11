import { useState, useEffect } from 'react';
import { fetchStats, fetchAlerts, fetchDisasters } from '../api';
import StatsCards from '../components/Dashboard/StatsCards';
import DisasterMap from '../components/Dashboard/DisasterMap';
import AlertsFeed from '../components/Dashboard/AlertsFeed';
import CategoryChart from '../components/Dashboard/CategoryChart';
import SourcesBreakdown from '../components/Dashboard/SourcesBreakdown';
import SeverityTimeline from '../components/Dashboard/SeverityTimeline';
import RecentDisasters from '../components/Dashboard/RecentDisasters';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [disasters, setDisasters] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsRes, disastersRes, alertsRes] = await Promise.all([
          fetchStats(),
          fetchDisasters({ limit: 500 }),
          fetchAlerts({ limit: 20 })
        ]);
        setStats(statsRes.data);
        setDisasters(disastersRes.data);
        setAlerts(alertsRes.data);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-spinner"></div>
        <span>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <StatsCards stats={stats?.overview} />

      <div className="dashboard-grid">
        <DisasterMap disasters={disasters} />
        <AlertsFeed alerts={alerts} />
      </div>

      <RecentDisasters disasters={stats?.recentDisasters} />

      <div className="dashboard-grid-bottom" style={{ marginTop: 20 }}>
        <CategoryChart data={stats?.categoryBreakdown} />
        <SourcesBreakdown data={stats?.sourceBreakdown} />
      </div>

      <div style={{ marginTop: 20 }}>
        <SeverityTimeline data={stats?.dailyTrend} />
      </div>
    </div>
  );
}
