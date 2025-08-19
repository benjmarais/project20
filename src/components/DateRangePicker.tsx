import React, { useState } from 'react';
import { DateRange } from '../types';
import './DateRangePicker.css';

interface DateRangePickerProps {
  onRangeChange: (range: DateRange) => void;
  currentRange: DateRange;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({ onRangeChange, currentRange }) => {
  const [showCustom, setShowCustom] = useState(false);

  const presets = [
    { label: 'All Time', value: null },
    { label: 'Last 7 Days', days: 7 },
    { label: 'Last 30 Days', days: 30 },
    { label: 'Last 90 Days', days: 90 },
    { label: 'This Month', period: 'month' },
    { label: 'This Year', period: 'year' },
    { label: 'Custom Range', custom: true }
  ];

  const getDateRange = (preset: any): DateRange => {
    if (!preset.value && preset.value !== null) {
      if (preset.days) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - preset.days);
        return {
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          preset: preset.label
        };
      }
      
      if (preset.period === 'month') {
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return {
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          preset: preset.label
        };
      }
      
      if (preset.period === 'year') {
        const now = new Date();
        const startDate = new Date(now.getFullYear(), 0, 1);
        const endDate = new Date(now.getFullYear(), 11, 31);
        return {
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          preset: preset.label
        };
      }
    }
    
    return { startDate: null, endDate: null, preset: preset.label };
  };

  const handlePresetClick = (preset: any) => {
    if (preset.custom) {
      setShowCustom(true);
      return;
    }
    
    const range = getDateRange(preset);
    onRangeChange(range);
    setShowCustom(false);
  };

  const handleCustomDateChange = (field: 'startDate' | 'endDate', value: string) => {
    const newRange = {
      ...currentRange,
      [field]: value,
      preset: 'Custom Range'
    };
    onRangeChange(newRange);
  };

  const getCurrentPresetLabel = () => {
    if (currentRange.preset) {
      return currentRange.preset;
    }
    if (currentRange.startDate || currentRange.endDate) {
      return 'Custom Range';
    }
    return 'All Time';
  };

  return (
    <div className="date-range-picker">
      <div className="preset-buttons">
        {presets.map((preset, index) => (
          <button
            key={index}
            className={`preset-btn ${getCurrentPresetLabel() === preset.label ? 'active' : ''}`}
            onClick={() => handlePresetClick(preset)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {showCustom && (
        <div className="custom-range">
          <div className="date-inputs">
            <div className="date-input-group">
              <label htmlFor="startDate">Start Date</label>
              <input
                type="date"
                id="startDate"
                value={currentRange.startDate || ''}
                onChange={(e) => handleCustomDateChange('startDate', e.target.value)}
              />
            </div>
            <div className="date-input-group">
              <label htmlFor="endDate">End Date</label>
              <input
                type="date"
                id="endDate"
                value={currentRange.endDate || ''}
                onChange={(e) => handleCustomDateChange('endDate', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
