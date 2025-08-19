import React, { useState, useEffect, useMemo, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import TradeForm from './components/TradeForm';
import TradeList from './components/TradeList';
import Dashboard from './components/Dashboard';
import DataManager from './components/DataManager';
import DateRangePicker from './components/DateRangePicker';
import { Trade, TradeFormData, DashboardStats, DateRange, EnhancedDashboardStats } from './types';
import './renderer.css';

const App: React.FC = () => {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [stats, setStats] = useState<DashboardStats | EnhancedDashboardStats>({
    totalTrades: 0,
    openTrades: 0,
    closedTrades: 0,
    totalPnL: 0,
    winRate: 0,
    averageWin: 0,
    averageLoss: 0
  });
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: null,
    endDate: null,
    preset: 'All Time'
  });

  // Load trades from database on component mount
  useEffect(() => {
    loadTrades();
  }, []);

  // Update stats when trades or date range changes
  useEffect(() => {
    loadStats();
  }, [trades, dateRange]);

  const loadTrades = useCallback(async () => {
    try {
      // This will be handled by the main process
      const response = await window.electronAPI.getAllTrades();
      setTrades(response);
    } catch (error) {
      console.error('Failed to load trades:', error);
    }
  }, []);

  const loadStats = useCallback(async () => {
    try {
      if (dateRange.startDate || dateRange.endDate) {
        const response = await window.electronAPI.getDashboardStatsForRange(dateRange);
        setStats(response);
      } else {
        const response = await window.electronAPI.getDashboardStats();
        setStats(response);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, [dateRange]);

  const handleAddTrade = useCallback(async (tradeData: TradeFormData) => {
    try {
      const newTrade: Omit<Trade, 'id'> = {
        symbol: tradeData.symbol,
        entryPrice: parseFloat(tradeData.entryPrice),
        shares: parseInt(tradeData.shares),
        direction: tradeData.direction,
        entryTime: new Date().toISOString(),
        notes: tradeData.notes,
        rationale: tradeData.rationale,
        indicators: tradeData.indicators,
        status: 'open'
      };

      await window.electronAPI.addTrade(newTrade);
      await loadTrades();
    } catch (error) {
      console.error('Failed to add trade:', error);
    }
  }, [loadTrades]);

  const handleCloseTrade = useCallback(async (id: number, exitPrice: number) => {
    try {
      await window.electronAPI.closeTrade(id, exitPrice, new Date().toISOString());
      await loadTrades();
    } catch (error) {
      console.error('Failed to close trade:', error);
    }
  }, [loadTrades]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Trading Diary</h1>
        <p>Track your day trading performance</p>
      </header>

      <main className="app-main">
        <div className="app-content">
          <TradeForm onSubmit={handleAddTrade} />
          <DateRangePicker 
            currentRange={dateRange}
            onRangeChange={setDateRange}
          />
          <Dashboard stats={stats} />
          <DataManager 
            onExportCSV={window.electronAPI.exportToCSV}
            onExportJSON={window.electronAPI.exportToJSON}
            onGetBackupInfo={window.electronAPI.getBackupInfo}
          />
          <TradeList trades={trades} onCloseTrade={handleCloseTrade} />
        </div>
      </main>
    </div>
  );
};

// Type declarations for Electron API
declare global {
  interface Window {
    electronAPI: {
      getAllTrades: () => Promise<Trade[]>;
      addTrade: (trade: Omit<Trade, 'id'>) => Promise<number>;
      closeTrade: (id: number, exitPrice: number, exitTime: string) => Promise<void>;
      getDashboardStats: () => Promise<DashboardStats>;
      getDashboardStatsForRange: (dateRange: DateRange) => Promise<EnhancedDashboardStats>;
      exportToCSV: () => Promise<string>;
      exportToJSON: () => Promise<string>;
      getBackupInfo: () => Promise<{ count: number; dates: string[] }>;
    };
  }
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);
