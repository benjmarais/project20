import * as fs from 'fs';
import * as path from 'path';
import { Trade, DashboardStats, DateRange, EnhancedDashboardStats } from '../types';

// Data validation schema
const validateTrade = (trade: any): trade is Trade => {
  return (
    typeof trade === 'object' &&
    typeof trade.id === 'number' &&
    typeof trade.symbol === 'string' &&
    trade.symbol.length > 0 && trade.symbol.length <= 10 &&
    typeof trade.entryPrice === 'number' &&
    trade.entryPrice > 0 &&
    typeof trade.shares === 'number' &&
    trade.shares > 0 &&
    (trade.direction === 'long' || trade.direction === 'short') &&
    typeof trade.entryTime === 'string' &&
    (trade.notes === undefined || typeof trade.notes === 'string') &&
    (trade.rationale === undefined || typeof trade.rationale === 'string') &&
    (trade.indicators === undefined || typeof trade.indicators === 'string') &&
    (trade.status === 'open' || trade.status === 'closed')
  );
};

class TradingDatabase {
  private dbPath: string;
  private backupDir: string;
  private trades: Trade[] = [];
  private nextId: number = 1;
  private sortedTrades: Trade[] = [];
  private statsCache: DashboardStats | null = null;
  private lastSaveTime: number = 0;
  private saveTimeout: NodeJS.Timeout | null = null;

  constructor() {
    this.dbPath = path.join(process.cwd(), 'trades.json');
    this.backupDir = path.join(process.cwd(), 'backups');
    this.ensureBackupDir();
    this.loadTrades();
  }

  private ensureBackupDir(): void {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  private loadTrades(): void {
    try {
      if (fs.existsSync(this.dbPath)) {
        const data = fs.readFileSync(this.dbPath, 'utf8');
        const parsedData = JSON.parse(data);
        
        // Validate data structure
        if (!Array.isArray(parsedData)) {
          throw new Error('Invalid data format: expected array');
        }
        
        // Validate each trade
        const validTrades: Trade[] = [];
        for (const trade of parsedData) {
          if (validateTrade(trade)) {
            validTrades.push(trade);
          } else {
            console.warn('Invalid trade data found:', trade);
          }
        }
        
        this.trades = validTrades;
        this.updateNextId();
        this.updateSortedTrades();
        console.log(`Loaded ${this.trades.length} valid trades`);
      }
    } catch (error) {
      console.error('Error loading trades:', error);
      // Try to restore from backup
      if (this.restoreFromBackup()) {
        console.log('Successfully restored from backup');
      } else {
        console.log('Starting with empty trade database');
        this.trades = [];
      }
    }
  }

  private updateNextId(): void {
    this.nextId = this.trades.length > 0 
      ? Math.max(...this.trades.map(t => t.id || 0)) + 1 
      : 1;
  }

  private updateSortedTrades(): void {
    this.sortedTrades = [...this.trades].sort((a, b) => 
      new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime()
    );
    this.invalidateStatsCache();
  }

  private invalidateStatsCache(): void {
    this.statsCache = null;
  }

  private saveTrades(): void {
    const now = Date.now();
    
    // Debounce saves - only save if 500ms have passed since last save
    if (now - this.lastSaveTime < 500) {
      if (this.saveTimeout) {
        clearTimeout(this.saveTimeout);
      }
      this.saveTimeout = setTimeout(() => this.saveTrades(), 500);
      return;
    }

    try {
      // Create backup before saving
      this.createBackup();
      
      // Save main file
      fs.writeFileSync(this.dbPath, JSON.stringify(this.trades, null, 2));
      this.lastSaveTime = now;
      
      // Clean up old backups (keep last 7 days)
      this.cleanupOldBackups();
    } catch (error) {
      console.error('Error saving trades:', error);
    }
  }

  private createBackup(): void {
    try {
      const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const backupPath = path.join(this.backupDir, `trades_${timestamp}.json`);
      
      // Only create backup if it doesn't exist for today
      if (!fs.existsSync(backupPath)) {
        fs.writeFileSync(backupPath, JSON.stringify(this.trades, null, 2));
        console.log(`Backup created: ${backupPath}`);
      }
    } catch (error) {
      console.error('Error creating backup:', error);
    }
  }

  private restoreFromBackup(): boolean {
    try {
      const files = fs.readdirSync(this.backupDir)
        .filter(file => file.startsWith('trades_') && file.endsWith('.json'))
        .sort()
        .reverse(); // Most recent first

      for (const file of files) {
        const backupPath = path.join(this.backupDir, file);
        try {
          const data = fs.readFileSync(backupPath, 'utf8');
          const parsedData = JSON.parse(data);
          
          if (Array.isArray(parsedData) && parsedData.length > 0) {
            const validTrades: Trade[] = [];
            for (const trade of parsedData) {
              if (validateTrade(trade)) {
                validTrades.push(trade);
              }
            }
            
            if (validTrades.length > 0) {
              this.trades = validTrades;
              this.updateNextId();
              this.updateSortedTrades();
              console.log(`Restored ${validTrades.length} trades from backup: ${file}`);
              return true;
            }
          }
        } catch (error) {
          console.error(`Error reading backup ${file}:`, error);
        }
      }
      return false;
    } catch (error) {
      console.error('Error restoring from backup:', error);
      return false;
    }
  }

  private cleanupOldBackups(): void {
    try {
      const files = fs.readdirSync(this.backupDir)
        .filter(file => file.startsWith('trades_') && file.endsWith('.json'))
        .map(file => ({
          name: file,
          path: path.join(this.backupDir, file),
          date: new Date(file.replace('trades_', '').replace('.json', ''))
        }))
        .sort((a, b) => b.date.getTime() - a.date.getTime());

      // Keep only last 7 days
      const filesToDelete = files.slice(7);
      for (const file of filesToDelete) {
        fs.unlinkSync(file.path);
        console.log(`Deleted old backup: ${file.name}`);
      }
    } catch (error) {
      console.error('Error cleaning up backups:', error);
    }
  }

  addTrade(trade: Omit<Trade, 'id'>): number {
    const newTrade: Trade = {
      ...trade,
      id: this.nextId++
    };
    
    this.trades.push(newTrade);
    this.updateSortedTrades();
    this.saveTrades();
    return newTrade.id!;
  }

  getAllTrades(): Trade[] {
    return this.sortedTrades;
  }

  getOpenTrades(): Trade[] {
    return this.trades.filter(trade => trade.status === 'open');
  }

  closeTrade(id: number, exitPrice: number, exitTime: string): void {
    const tradeIndex = this.trades.findIndex(trade => trade.id === id);
    if (tradeIndex === -1) return;

    const trade = this.trades[tradeIndex];
    
    // Calculate P&L
    const pnl = this.calculatePnL(trade.entryPrice, exitPrice, trade.shares, trade.direction);

    this.trades[tradeIndex] = {
      ...trade,
      exitPrice,
      exitTime,
      pnl,
      status: 'closed'
    };

    this.updateSortedTrades();
    this.saveTrades();
  }

  getTradeById(id: number): Trade | undefined {
    return this.trades.find(trade => trade.id === id);
  }

  getDashboardStats(): DashboardStats {
    return this.getDashboardStatsForRange(null);
  }

  getDashboardStatsForRange(dateRange: DateRange | null): EnhancedDashboardStats {
    const filteredTrades = this.filterTradesByDateRange(this.trades, dateRange);
    const stats = this.calculateStatsFromTrades(filteredTrades);
    
    return {
      ...stats,
      dateRange: dateRange || { startDate: null, endDate: null },
      periodLabel: this.formatPeriodLabel(dateRange)
    };
  }

  private filterTradesByDateRange(trades: Trade[], dateRange: DateRange | null): Trade[] {
    if (!dateRange || (!dateRange.startDate && !dateRange.endDate)) {
      return trades;
    }

    return trades.filter(trade => {
      const tradeDate = new Date(trade.entryTime);
      
      if (dateRange.startDate) {
        const startDate = new Date(dateRange.startDate);
        if (tradeDate < startDate) return false;
      }
      
      if (dateRange.endDate) {
        const endDate = new Date(dateRange.endDate);
        endDate.setHours(23, 59, 59, 999); // Include entire end date
        if (tradeDate > endDate) return false;
      }
      
      return true;
    });
  }

  private calculatePnL(entryPrice: number, exitPrice: number, shares: number, direction: 'long' | 'short'): number {
    const pnl = direction === 'long' 
      ? (exitPrice - entryPrice) * shares
      : (entryPrice - exitPrice) * shares;
    
    return pnl;
  }

  private calculateStatsFromTrades(trades: Trade[]): DashboardStats {
    // Single pass calculation for all stats
    let totalTrades = 0;
    let openTrades = 0;
    let closedTrades = 0;
    let totalPnL = 0;
    let wins = 0;
    let totalWins = 0;
    let losses = 0;
    let totalLosses = 0;
    let breakeven = 0;
    let totalRisk = 0; // Total capital at risk

    for (const trade of trades) {
      totalTrades++;
      
      if (trade.status === 'open') {
        openTrades++;
        // For now, don't include unrealized P&L in total calculations
        // This could be enhanced with real-time price data later
      } else if (trade.status === 'closed' && trade.pnl !== undefined) {
        closedTrades++;
        totalPnL += trade.pnl;
        
        // Calculate capital at risk for this trade
        const capitalAtRisk = trade.entryPrice * trade.shares;
        totalRisk += capitalAtRisk;
        
        if (trade.pnl > 0) {
          wins++;
          totalWins += trade.pnl;
        } else if (trade.pnl < 0) {
          losses++;
          totalLosses += Math.abs(trade.pnl); // Store as positive for calculations
        } else {
          breakeven++;
        }
      }
    }

    // Calculate win rate (wins / total closed trades)
    const winRate = closedTrades > 0 ? (wins / closedTrades) * 100 : 0;
    
    // Calculate average win (positive P&L trades only)
    const averageWin = wins > 0 ? totalWins / wins : 0;
    
    // Calculate average loss (negative P&L trades only, stored as positive)
    const averageLoss = losses > 0 ? totalLosses / losses : 0;
    
    // Calculate profit factor (total wins / total losses)
    const profitFactor = totalLosses > 0 ? totalWins / totalLosses : (totalWins > 0 ? Infinity : 0);
    
    // Calculate return on risk (total P&L / total capital at risk)
    const returnOnRisk = totalRisk > 0 ? (totalPnL / totalRisk) * 100 : 0;

    return {
      totalTrades,
      openTrades,
      closedTrades,
      totalPnL: Math.round(totalPnL * 100) / 100, // Round to 2 decimal places
      winRate: Math.round(winRate * 100) / 100,
      averageWin: Math.round(averageWin * 100) / 100,
      averageLoss: Math.round(averageLoss * 100) / 100,
      profitFactor: Math.round(profitFactor * 100) / 100,
      returnOnRisk: Math.round(returnOnRisk * 100) / 100
    };
  }

  private formatPeriodLabel(dateRange: DateRange | null): string {
    if (!dateRange) return 'All Time';
    
    if (dateRange.preset) {
      return dateRange.preset;
    }
    
    if (dateRange.startDate && dateRange.endDate) {
      const start = new Date(dateRange.startDate).toLocaleDateString();
      const end = new Date(dateRange.endDate).toLocaleDateString();
      return `${start} - ${end}`;
    }
    
    if (dateRange.startDate) {
      return `From ${new Date(dateRange.startDate).toLocaleDateString()}`;
    }
    
    if (dateRange.endDate) {
      return `Until ${new Date(dateRange.endDate).toLocaleDateString()}`;
    }
    
    return 'All Time';
  }

  // Export functionality
  exportToCSV(): string {
    const headers = ['ID', 'Symbol', 'Entry Price', 'Shares', 'Direction', 'Entry Time', 'Exit Price', 'Exit Time', 'P&L', 'Status', 'Rationale', 'Indicators', 'Notes'];
    const rows = this.trades.map(trade => [
      trade.id,
      trade.symbol,
      trade.entryPrice,
      trade.shares,
      trade.direction,
      trade.entryTime,
      trade.exitPrice || '',
      trade.exitTime || '',
      trade.pnl || '',
      trade.status,
      trade.rationale || '',
      trade.indicators || '',
      trade.notes || ''
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    return csvContent;
  }

  exportToJSON(): string {
    return JSON.stringify(this.trades, null, 2);
  }

  getBackupInfo(): { count: number; dates: string[] } {
    try {
      const files = fs.readdirSync(this.backupDir)
        .filter(file => file.startsWith('trades_') && file.endsWith('.json'))
        .map(file => file.replace('trades_', '').replace('.json', ''))
        .sort()
        .reverse();

      return {
        count: files.length,
        dates: files
      };
    } catch (error) {
      return { count: 0, dates: [] };
    }
  }

  close() {
    // No cleanup needed for file-based storage
  }
}

export default TradingDatabase;
