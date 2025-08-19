export interface Trade {
  id?: number;
  symbol: string;
  entryPrice: number;
  shares: number;
  direction: 'long' | 'short';
  entryTime: string;
  exitPrice?: number;
  exitTime?: string;
  notes?: string;
  rationale?: string;
  indicators?: string;
  pnl?: number;
  status: 'open' | 'closed';
}

export interface TradeFormData {
  symbol: string;
  entryPrice: string;
  shares: string;
  direction: 'long' | 'short';
  notes: string;
  rationale: string;
  indicators: string;
}

export interface DashboardStats {
  totalTrades: number;
  openTrades: number;
  closedTrades: number;
  totalPnL: number;
  winRate: number;
  averageWin: number;
  averageLoss: number;
  profitFactor?: number;
  returnOnRisk?: number;
}

export interface DateRange {
  startDate: string | null;
  endDate: string | null;
  preset?: string;
}

export interface EnhancedDashboardStats extends DashboardStats {
  dateRange: DateRange;
  periodLabel: string;
}
