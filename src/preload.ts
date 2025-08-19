import { contextBridge, ipcRenderer } from 'electron';
import { Trade, DashboardStats, DateRange, EnhancedDashboardStats } from './types';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  getAllTrades: () => ipcRenderer.invoke('getAllTrades'),
  addTrade: (trade: Omit<Trade, 'id'>) => ipcRenderer.invoke('addTrade', trade),
  closeTrade: (id: number, exitPrice: number, exitTime: string) => 
    ipcRenderer.invoke('closeTrade', id, exitPrice, exitTime),
  getDashboardStats: (): Promise<DashboardStats> => ipcRenderer.invoke('getDashboardStats'),
  getDashboardStatsForRange: (dateRange: DateRange): Promise<EnhancedDashboardStats> => 
    ipcRenderer.invoke('getDashboardStatsForRange', dateRange),
  exportToCSV: () => ipcRenderer.invoke('exportToCSV'),
  exportToJSON: () => ipcRenderer.invoke('exportToJSON'),
  getBackupInfo: () => ipcRenderer.invoke('getBackupInfo')
});
