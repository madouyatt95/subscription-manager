import { DashboardStats } from '@/components/dashboard/DashboardStats';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { RecentActivity } from '@/components/dashboard/RecentActivity';

export default function DashboardPage() {
  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Bonjour' : now.getHours() < 18 ? 'Bon après-midi' : 'Bonsoir';

  return (
    <main className="dashboard-page">
      {/* Greeting */}
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">{greeting} 👋</h1>
      </div>

      {/* Hero Revenue */}
      <div className="hero-stat">
        <DashboardStats />
      </div>

      {/* Metric Cards Row */}
      <div className="metrics-row">
        <div className="metric-card">
          <div className="metric-icon metric-icon-violet">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div className="metric-info">
            <span className="metric-label">Clients</span>
            <span className="metric-value" id="clients-count">0</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon-cyan">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div className="metric-info">
            <span className="metric-label">Actifs</span>
            <span className="metric-value" id="actifs-count">0</span>
          </div>
        </div>

        <div className="metric-card metric-card-danger">
          <div className="metric-icon metric-icon-red">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div className="metric-info">
            <span className="metric-label">Impayés</span>
            <span className="metric-value metric-value-danger" id="impayes-count">0</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Recent Activity */}
      <RecentActivity />

      {/* Bottom spacing for floating nav */}
      <div className="nav-spacer" />
    </main>
  );
}
