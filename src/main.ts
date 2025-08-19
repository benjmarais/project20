import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import TradingDatabase from './database/database';
import { Trade, DashboardStats, DateRange, EnhancedDashboardStats } from './types';

let mainWindow: BrowserWindow | null = null;
let database: TradingDatabase;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'default',
    backgroundColor: '#1a1a1a',
    show: false, // Don't show until ready
    center: true,
    alwaysOnTop: false, // Allow normal window behavior for scrolling
    skipTaskbar: true, // Don't show in taskbar
    focusable: true,
    resizable: true,
    minimizable: false, // Prevent minimizing
    maximizable: true
  });

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    mainWindow?.focus();
    console.log('Trading Diary window is now visible');
  });

  // Load the app
  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Initialize database
function initializeDatabase() {
  database = new TradingDatabase();
}

// IPC handlers for database operations
ipcMain.handle('getAllTrades', async () => {
  try {
    return database.getAllTrades();
  } catch (error) {
    console.error('Error getting all trades:', error);
    throw error;
  }
});

ipcMain.handle('addTrade', async (event, trade: Omit<Trade, 'id'>) => {
  try {
    return database.addTrade(trade);
  } catch (error) {
    console.error('Error adding trade:', error);
    throw error;
  }
});

ipcMain.handle('closeTrade', async (event, id: number, exitPrice: number, exitTime: string) => {
  try {
    database.closeTrade(id, exitPrice, exitTime);
  } catch (error) {
    console.error('Error closing trade:', error);
    throw error;
  }
});

ipcMain.handle('getDashboardStats', async (): Promise<DashboardStats> => {
  try {
    return database.getDashboardStats();
  } catch (error) {
    console.error('Error getting dashboard stats:', error);
    throw error;
  }
});

ipcMain.handle('getDashboardStatsForRange', async (event, dateRange: DateRange): Promise<EnhancedDashboardStats> => {
  try {
    return database.getDashboardStatsForRange(dateRange);
  } catch (error) {
    console.error('Error getting dashboard stats for range:', error);
    throw error;
  }
});

ipcMain.handle('exportToCSV', async () => {
  try {
    return database.exportToCSV();
  } catch (error) {
    console.error('Error exporting to CSV:', error);
    throw error;
  }
});

ipcMain.handle('exportToJSON', async () => {
  try {
    return database.exportToJSON();
  } catch (error) {
    console.error('Error exporting to JSON:', error);
    throw error;
  }
});

ipcMain.handle('getBackupInfo', async () => {
  try {
    return database.getBackupInfo();
  } catch (error) {
    console.error('Error getting backup info:', error);
    throw error;
  }
});

// App lifecycle events
app.whenReady().then(() => {
  initializeDatabase();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (database) {
    database.close();
  }
});

// Handle app quit
app.on('quit', () => {
  if (database) {
    database.close();
  }
});
