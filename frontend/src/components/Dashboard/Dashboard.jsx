import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Area, AreaChart } from 'recharts';
import './Dashboard.css';

const API = 'http://localhost:5000';

function StatCard({ label, value, icon, accent, sub }) {
  return (
    <div className="dash-stat card" style={{ '--accent': accent }}>
      <div className="dash-stat__top">
        <span className="dash-stat__icon">{icon}</span>
        <div className="dash-stat__value">{value ?? '—'}</div>
      </div>
      <div className="dash-stat__label">{label}</div>
      {sub && <div className="dash-stat__sub">{sub}</div>}
      <div className="dash-stat__bar" />
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <div className="chart-tooltip__label">{label}</div>
        <div className="chart-tooltip__val">{payload[0].value}</div>
      </div>
    );
  }
  return null;
};

function statusBadge(status) {
  const cls = { MISSING: 'badge badge-missing', FOUND: 'badge badge-found', CLOSED: 'badge badge-closed' };
  const dot = <span className="badge-dot" />;
  return <span className={cls[status] || 'badge'}>{dot}{status}</span>;
}

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res  = await fetch(`${API}/api/missingpeople/stats`);
      const data = await res.json();
      if (data.success) setStats(data.data);
      else setError('Failed to load statistics');
    } catch { setError('Cannot connect to backend at port 5000.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchStats(); }, []);

  if (loading) return (
    <div className="dash-loading">
      <div className="dash-loading__inner">
        <div className="spinner" />
        <div className="dash-loading__text">INITIALIZING DASHBOARD...</div>
      </div>
    </div>
  );

  if (error) return (
    <div className="dash-error">
      <div className="dash-error__icon">⚠</div>
      <div className="dash-error__title">CONNECTION FAILED</div>
      <div className="dash-error__msg">{error}</div>
      <button className="btn btn-outline" onClick={fetchStats}>RETRY</button>
    </div>
  );

  const lineData = (stats.detectionsByDay || []).map(d => ({ date: d.date?.slice(5) || '', count: d.count }));
  const barData  = (stats.byRegion || []).map(r => ({ region: r.region || 'Unknown', count: r.count }));

  return (
    <div className="dash fade-in">
      <div className="container">

        {/* Header */}
        <div className="dash__header">
          <div>
            <span className="tag">ANALYTICS</span>
            <h1 className="section-title" style={{ marginTop: 10 }}>DASHBOARD</h1>
            <p className="section-subtitle">Live surveillance statistics and case overview</p>
          </div>

          <button className="btn btn-outline" onClick={fetchStats}>↻ REFRESH</button>

        </div>

        {/* Stat cards */}
        <div className="dash__stats">
          <StatCard label="TOTAL CASES"      value={stats.totalCases}       icon="◉" accent="var(--cyan)"  sub="All registered" />
          <StatCard label="STILL MISSING"    value={stats.totalMissing}     icon="◉" accent="var(--red)"   sub="Active search" />
          <StatCard label="FOUND"            value={stats.totalFound}       icon="◉" accent="var(--green)" sub="Located" />
          <StatCard label="CLOSED"           value={stats.totalClosed}      icon="◉" accent="var(--text-muted)" sub="Resolved" />

          <StatCard label="LAST 24 HOURS"    value={stats.recentDetections} icon="⚡" accent="var(--amber)" sub="Recent events" />
        </div>

        {/* Charts */}
        <div className="dash__charts">
          <div className="card dash__chart-card">
            <div className="dash__chart-header">
              <span className="dash__chart-title">DETECTIONS — LAST 7 DAYS</span>
              <span className="dash__chart-badge">LIVE</span>
            </div>
            {lineData.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">◈</div>
                <div className="empty-title">NO DATA YET</div>
                <div className="empty-text">Start surveillance to generate detection data</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={lineData} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#00D4FF" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#3D5A7A', fontFamily: 'JetBrains Mono' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#3D5A7A', fontFamily: 'JetBrains Mono' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="count" stroke="#00D4FF" strokeWidth={2} fill="url(#cyanGrad)" dot={{ fill: '#00D4FF', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#00D4FF' }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="card dash__chart-card">
            <div className="dash__chart-header">
              <span className="dash__chart-title">BY REGION</span>
              <span className="dash__chart-badge">TOP 5</span>
            </div>
            {barData.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">◇</div>
                <div className="empty-title">NO REGION DATA</div>
                <div className="empty-text">Region data appears after first detections</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" />
                  <XAxis dataKey="region" tick={{ fontSize: 10, fill: '#3D5A7A', fontFamily: 'JetBrains Mono' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#3D5A7A', fontFamily: 'JetBrains Mono' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" fill="#2563EB" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Recent Cases */}
        <div className="card dash__table-card">
          <div className="dash__chart-header">
            <span className="dash__chart-title">RECENT CASES</span>
            <span className="dash__chart-badge">LATEST 5</span>
          </div>
          {!stats.recentCases?.length ? (
            <div className="empty-state">
              <div className="empty-icon">◉</div>
              <div className="empty-title">NO CASES YET</div>
              <div className="empty-text">Register a missing person to see them here</div>
            </div>
          ) : (
            <table className="dash__table">
              <thead>
                <tr>
                  {['NAME', 'AADHAAR', 'GENDER', 'REGISTERED', 'STATUS'].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.recentCases.map(c => (
                  <tr key={c.adhaar_number}>
                    <td className="dash__td-name">{c.name}</td>
                    <td><span className="mono">{c.adhaar_number}</span></td>
                    <td>{c.Gender || '—'}</td>
                    <td>{c.date_registered ? new Date(c.date_registered).toLocaleDateString('en-IN') : '—'}</td>
                    <td>{statusBadge(c.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </div>
  );
}
