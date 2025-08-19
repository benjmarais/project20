import React, { useState } from 'react';
import { Trade } from '../types';
import './TradeList.css';

interface TradeListProps {
  trades: Trade[];
  onCloseTrade: (id: number, exitPrice: number) => void;
}

const TradeList: React.FC<TradeListProps> = ({ trades, onCloseTrade }) => {
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [symbolFilter, setSymbolFilter] = useState('');

  const filteredTrades = trades.filter(trade => {
    const matchesStatus = filter === 'all' || trade.status === filter;
    const matchesSymbol = symbolFilter === '' || 
      trade.symbol.toLowerCase().includes(symbolFilter.toLowerCase());
    return matchesStatus && matchesSymbol;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getPnLColor = (pnl?: number) => {
    if (!pnl) return '#cccccc';
    return pnl >= 0 ? '#4caf50' : '#f44336';
  };

  const getDirectionColor = (direction: string) => {
    return direction === 'long' ? '#4caf50' : '#ff9800';
  };

  return (
    <div className="trade-list-container">
      <div className="trade-list-header">
        <h2>Trade History</h2>
        <div className="filters">
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value as 'all' | 'open' | 'closed')}
            className="filter-select"
          >
            <option value="all">All Trades</option>
            <option value="open">Open Trades</option>
            <option value="closed">Closed Trades</option>
          </select>
          <input
            type="text"
            placeholder="Filter by symbol..."
            value={symbolFilter}
            onChange={(e) => setSymbolFilter(e.target.value)}
            className="symbol-filter"
          />
        </div>
      </div>

      <div className="trade-list">
        {filteredTrades.length === 0 ? (
          <div className="no-trades">
            <p>No trades found</p>
          </div>
        ) : (
          filteredTrades.map(trade => (
            <div key={trade.id} className={`trade-item ${trade.status}`}>
              <div className="trade-header">
                <div className="trade-symbol">
                  <span className="symbol">{trade.symbol}</span>
                  <span 
                    className="direction-badge"
                    style={{ backgroundColor: getDirectionColor(trade.direction) }}
                  >
                    {trade.direction.toUpperCase()}
                  </span>
                  <span 
                    className="status-badge"
                    style={{ 
                      backgroundColor: trade.status === 'open' ? '#ff9800' : '#4caf50' 
                    }}
                  >
                    {trade.status.toUpperCase()}
                  </span>
                </div>
                <div className="trade-time">
                  {formatDate(trade.entryTime)}
                </div>
              </div>

              <div className="trade-details">
                <div className="trade-info">
                  <div className="info-row">
                    <span className="label">Entry Price:</span>
                    <span className="value">{formatCurrency(trade.entryPrice)}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Shares:</span>
                    <span className="value">{trade.shares.toLocaleString()}</span>
                  </div>
                  {trade.exitPrice && (
                    <div className="info-row">
                      <span className="label">Exit Price:</span>
                      <span className="value">{formatCurrency(trade.exitPrice)}</span>
                    </div>
                  )}
                  {trade.pnl !== undefined && (
                    <div className="info-row">
                      <span className="label">P&L:</span>
                      <span 
                        className="value pnl"
                        style={{ color: getPnLColor(trade.pnl) }}
                      >
                        {formatCurrency(trade.pnl)}
                      </span>
                    </div>
                  )}
                </div>

                {trade.rationale && (
                  <div className="trade-notes">
                    <span className="label">Rationale:</span>
                    <p>{trade.rationale}</p>
                  </div>
                )}

                {trade.indicators && (
                  <div className="trade-notes">
                    <span className="label">Indicators:</span>
                    <p>{trade.indicators}</p>
                  </div>
                )}

                {trade.notes && (
                  <div className="trade-notes">
                    <span className="label">Notes:</span>
                    <p>{trade.notes}</p>
                  </div>
                )}

                {trade.status === 'open' && (
                  <div className="close-trade-section">
                    <button 
                      className="close-trade-btn"
                      onClick={() => {
                        const exitPrice = prompt('Enter exit price:');
                        if (exitPrice && !isNaN(parseFloat(exitPrice))) {
                          onCloseTrade(trade.id!, parseFloat(exitPrice));
                        }
                      }}
                    >
                      Close Trade
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TradeList;
