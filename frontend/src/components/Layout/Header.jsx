import { useState, useEffect } from 'react';
import { Search, Bell, Clock } from 'lucide-react';

export default function Header({ collapsed, unreadAlerts }) {
  const [time, setTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  return (
    <header className={`header ${collapsed ? 'collapsed' : ''}`}>
      <div className="header-search">
        <Search size={16} color="var(--text-muted)" />
        <input
          type="text"
          placeholder="Search disasters, alerts, locations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="header-right">
        <div className="header-time">
          <div className="pulse-dot"></div>
          <Clock size={14} />
          <span>{formatTime(time)}</span>
        </div>

        <button className="header-notifications">
          <Bell size={20} />
          {unreadAlerts > 0 && (
            <span className="notif-badge">{unreadAlerts > 9 ? '9+' : unreadAlerts}</span>
          )}
        </button>
      </div>
    </header>
  );
}
