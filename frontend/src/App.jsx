import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Dashboard from './pages/Dashboard';
import Disasters from './pages/Disasters';
import Alerts from './pages/Alerts';
import Analytics from './pages/Analytics';
import { fetchUnreadCount } from './api';
import './index.css';

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);

  useEffect(() => {
    const loadUnread = async () => {
      try {
        const res = await fetchUnreadCount();
        setUnreadAlerts(res.data.count);
      } catch (err) {
        console.error('Failed to fetch unread count:', err);
      }
    };

    loadUnread();
    const interval = setInterval(loadUnread, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <div className="app-layout">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          unreadAlerts={unreadAlerts}
        />
        <div className={`main-content ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <Header collapsed={sidebarCollapsed} unreadAlerts={unreadAlerts} />
          <main className="page-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/disasters" element={<Disasters />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/analytics" element={<Analytics />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
