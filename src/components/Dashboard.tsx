import React from 'react';
import { DashboardStats, EnhancedDashboardStats } from '../types';
import './Dashboard.css';

interface DashboardProps {
  stats: DashboardStats | EnhancedDashboardStats;
}

const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getPnLColor = (amount: number) => {
    return amount >= 0 ? '#4caf50' : '#f44336';
  };

  const getWinRateColor = (rate: number) => {
    if (rate >= 60) return '#4caf50';
    if (rate >= 40) return '#ff9800';
    return '#f44336';
  };

  const isEnhanced = (stats: DashboardStats | EnhancedDashboardStats): stats is EnhancedDashboardStats => {
    return 'periodLabel' in stats;
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Trading Dashboard</h2>
        {isEnhanced(stats) && (
          <div className="period-label">
            {stats.periodLabel}
          </div>
        )}
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">Total Trades</div>
          <div className="stat-value">{stats.totalTrades}</div>
          <div className="stat-breakdown">
            <span className="open-trades">{stats.openTrades} Open</span>
            <span className="closed-trades">{stats.closedTrades} Closed</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">Total P&L</div>
          <div 
            className="stat-value pnl"
            style={{ color: getPnLColor(stats.totalPnL) }}
          >
            {formatCurrency(stats.totalPnL)}
          </div>
          <div className="stat-subtitle">
            All closed trades
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">Win Rate</div>
          <div 
            className="stat-value win-rate"
            style={{ color: getWinRateColor(stats.winRate) }}
          >
            {stats.winRate}%
          </div>
          <div className="stat-subtitle">
            Closed trades only
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">Avg Win</div>
          <div className="stat-value positive">
            {formatCurrency(stats.averageWin)}
          </div>
          <div className="stat-subtitle">
            Per winning trade
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">Avg Loss</div>
          <div className="stat-value negative">
            {formatCurrency(stats.averageLoss)}
          </div>
          <div className="stat-subtitle">
            Per losing trade
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">Risk/Reward</div>
          <div className="stat-value">
            {stats.averageLoss !== 0 
              ? Math.abs(stats.averageWin / stats.averageLoss).toFixed(2)
              : 'N/A'
            }
          </div>
          <div className="stat-subtitle">
            Win/Loss ratio
          </div>
        </div>

        {stats.profitFactor !== undefined && (
          <div className="stat-card">
            <div className="stat-header">Profit Factor</div>
            <div className="stat-value" style={{ color: stats.profitFactor >= 1 ? '#4caf50' : '#f44336' }}>
              {stats.profitFactor === Infinity ? '∞' : stats.profitFactor.toFixed(2)}
            </div>
            <div className="stat-subtitle">
              Total wins / Total losses
            </div>
          </div>
        )}

        {stats.returnOnRisk !== undefined && (
          <div className="stat-card">
            <div className="stat-header">Return on Risk</div>
            <div className="stat-value" style={{ color: stats.returnOnRisk >= 0 ? '#4caf50' : '#f44336' }}>
              {stats.returnOnRisk.toFixed(2)}%
            </div>
            <div className="stat-subtitle">
              P&L / Capital at risk
            </div>
          </div>
        )}
      </div>

      {stats.totalTrades === 0 && (
        <div className="empty-state">
          <p>No trades recorded yet. Start by adding your first trade!</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
