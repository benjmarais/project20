import React, { useState, useEffect } from 'react';
import './DataManager.css';

interface DataManagerProps {
  onExportCSV: () => Promise<string>;
  onExportJSON: () => Promise<string>;
  onGetBackupInfo: () => Promise<{ count: number; dates: string[] }>;
}

const DataManager: React.FC<DataManagerProps> = ({ onExportCSV, onExportJSON, onGetBackupInfo }) => {
  const [backupInfo, setBackupInfo] = useState<{ count: number; dates: string[] }>({ count: 0, dates: [] });

  useEffect(() => {
    loadBackupInfo();
  }, []);

  const loadBackupInfo = async () => {
    try {
      const info = await onGetBackupInfo();
      setBackupInfo(info);
    } catch (error) {
      console.error('Failed to load backup info:', error);
    }
  };

  const handleExportCSV = async () => {
    try {
      const csvData = await onExportCSV();
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trades_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export CSV:', error);
      alert('Failed to export CSV file');
    }
  };

  const handleExportJSON = async () => {
    try {
      const jsonData = await onExportJSON();
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trades_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export JSON:', error);
      alert('Failed to export JSON file');
    }
  };

  return (
    <div className="data-manager-container">
      <h2>Data Management</h2>
      
      <div className="backup-info">
        <h3>Backup Status</h3>
        <p>Daily backups: {backupInfo.count} available</p>
        {backupInfo.dates.length > 0 && (
          <div className="backup-dates">
            <span>Recent backups:</span>
            <div className="date-list">
              {backupInfo.dates.slice(0, 5).map((date, index) => (
                <span key={index} className="backup-date">{date}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="export-section">
        <h3>Export Data</h3>
        <div className="export-buttons">
          <button onClick={handleExportCSV} className="export-btn csv">
            Export to CSV
          </button>
          <button onClick={handleExportJSON} className="export-btn json">
            Export to JSON
          </button>
        </div>
        <p className="export-note">
          Exports include all your trading data for external analysis
        </p>
      </div>

      <div className="data-info">
        <h3>Data Safety</h3>
        <ul>
          <li>✓ Automatic daily backups (last 7 days)</li>
          <li>✓ Data validation on load</li>
          <li>✓ Corruption recovery from backups</li>
          <li>✓ Export for external analysis</li>
        </ul>
      </div>
    </div>
  );
};

export default DataManager;
