import React, { useState } from 'react';
import { TradeFormData } from '../types';
import './TradeForm.css';

interface TradeFormProps {
  onSubmit: (trade: TradeFormData) => void;
}

const TradeForm: React.FC<TradeFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState<TradeFormData>({
    symbol: '',
    entryPrice: '',
    shares: '',
    direction: 'long',
    notes: '',
    rationale: '',
    indicators: ''
  });

  const validateForm = (): boolean => {
    // Symbol validation - only letters and numbers, 1-10 characters
    const symbolRegex = /^[A-Z0-9]{1,10}$/;
    if (!symbolRegex.test(formData.symbol)) {
      alert('Symbol must be 1-10 letters/numbers only (e.g., AAPL, TSLA)');
      return false;
    }

    // Price validation - reasonable range for stocks
    const price = parseFloat(formData.entryPrice);
    if (isNaN(price) || price <= 0 || price > 100000) {
      alert('Entry price must be between $0.01 and $100,000');
      return false;
    }

    // Shares validation
    const shares = parseInt(formData.shares);
    if (isNaN(shares) || shares <= 0 || shares > 1000000) {
      alert('Shares must be between 1 and 1,000,000');
      return false;
    }

    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.symbol && formData.entryPrice && formData.shares && validateForm()) {
      onSubmit(formData);
      setFormData({
        symbol: '',
        entryPrice: '',
        shares: '',
        direction: 'long',
        notes: '',
        rationale: '',
        indicators: ''
      });
    }
  };

  const handleInputChange = (field: keyof TradeFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="trade-form-container">
      <h2>New Trade Entry</h2>
      <form onSubmit={handleSubmit} className="trade-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="symbol">Symbol</label>
            <input
              type="text"
              id="symbol"
              value={formData.symbol}
              onChange={(e) => handleInputChange('symbol', e.target.value.toUpperCase())}
              placeholder="AAPL"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="entryPrice">Entry Price</label>
            <input
              type="number"
              id="entryPrice"
              value={formData.entryPrice}
              onChange={(e) => handleInputChange('entryPrice', e.target.value)}
              placeholder="150.00"
              step="0.01"
              min="0"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="shares">Shares</label>
            <input
              type="number"
              id="shares"
              value={formData.shares}
              onChange={(e) => handleInputChange('shares', e.target.value)}
              placeholder="100"
              min="1"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="direction">Direction</label>
            <select
              id="direction"
              value={formData.direction}
              onChange={(e) => handleInputChange('direction', e.target.value as 'long' | 'short')}
            >
              <option value="long">Long</option>
              <option value="short">Short</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="rationale">Trade Rationale</label>
          <textarea
            id="rationale"
            value={formData.rationale}
            onChange={(e) => handleInputChange('rationale', e.target.value)}
            rows={2}
            maxLength={200}
          />
        </div>

        <div className="form-group">
          <label htmlFor="indicators">Technical Indicators</label>
          <textarea
            id="indicators"
            value={formData.indicators}
            onChange={(e) => handleInputChange('indicators', e.target.value)}
            rows={2}
            maxLength={200}
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            rows={2}
          />
        </div>

        <button type="submit" className="submit-btn">
          Add Trade
        </button>
      </form>
    </div>
  );
};

export default TradeForm;
