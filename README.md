# Trading Diary - Professional Trading Analytics Tool

A powerful desktop application for tracking and analyzing your trading performance with advanced analytics and qualitative insights.

## 🚀 Features

### 📊 **Core Functionality**
- **Trade Entry**: Log trades with symbol, price, shares, direction
- **Qualitative Data**: Track trade rationale and technical indicators
- **Real-time Analytics**: P&L, win rate, profit factor, return on risk
- **Date Range Filtering**: Analyze performance by any time period
- **Data Management**: Automatic backups, CSV/JSON export

### 🎯 **Advanced Analytics**
- **Profit Factor**: Total wins ÷ Total losses
- **Return on Risk**: P&L ÷ Capital at risk
- **Win Rate**: Percentage of profitable trades
- **Risk/Reward Ratio**: Average win ÷ Average loss
- **Date Range Analysis**: Filter by days, months, years

### 💾 **Data Security**
- **Automatic Backups**: Daily backups with 7-day rotation
- **Data Validation**: Schema validation and corruption recovery
- **Export Options**: CSV and JSON formats for external analysis
- **Local Storage**: All data stored locally for privacy

### 🎨 **User Experience**
- **Dark Mode**: Easy on the eyes for extended use
- **Responsive Design**: Works on different screen sizes
- **Clean Interface**: Streamlined, professional appearance
- **System Integration**: Global alias `TDiary` for easy access

## 🛠️ Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Setup
```bash
# Clone the repository
git clone <your-repo-url>
cd project20

# Install dependencies
npm install

# Build the application
npm run build

# Launch the application
npm start
```

### Global Access
The project includes a system-wide alias for easy access:
```bash
# From anywhere in your system
TDiary
```

## 📈 Usage

### Adding Trades
1. Enter trade details (symbol, price, shares, direction)
2. Add qualitative data (rationale, indicators, notes)
3. Submit to log the trade

### Analyzing Performance
1. Use date range picker to filter by time period
2. View real-time analytics in the dashboard
3. Export data for external analysis

### Data Management
- **Backups**: Automatically created daily
- **Export**: Use Data Manager to export to CSV/JSON
- **Recovery**: Automatic corruption detection and recovery

## 🔧 Development

### Project Structure
```
src/
├── components/          # React components
│   ├── TradeForm.tsx   # Trade entry form
│   ├── TradeList.tsx   # Trade history display
│   ├── Dashboard.tsx   # Analytics dashboard
│   ├── DataManager.tsx # Data management
│   └── DateRangePicker.tsx # Date filtering
├── database/           # Data management
│   └── database.ts     # Core database logic
├── types/              # TypeScript definitions
│   └── index.ts        # Interface definitions
├── main.ts            # Electron main process
├── preload.ts         # Electron preload script
└── renderer.tsx       # React application entry
```

### Available Scripts
```bash
npm start          # Build and launch application
npm run build      # Build for production
npm run dev        # Development mode with hot reload
npm run dist       # Create distributable package
```

## 📊 Analytics Features

### Quantitative Metrics
- **Total P&L**: Net profit/loss across all trades
- **Win Rate**: Percentage of profitable trades
- **Average Win/Loss**: Mean profit/loss per trade
- **Profit Factor**: Efficiency ratio (wins/losses)
- **Return on Risk**: Risk-adjusted performance

### Qualitative Insights
- **Trade Rationale**: Why you entered each trade
- **Technical Indicators**: Analysis tools used
- **Pattern Recognition**: Identify successful setups
- **Learning Opportunities**: Track improvement over time

## 🔒 Privacy & Security

- **Local Storage**: All data stored on your machine
- **No Cloud Dependencies**: Works completely offline
- **Data Ownership**: You control all your trading data
- **Export Control**: Choose what data to share externally

## 🚀 Future Enhancements

### Planned Features
- **LLM Integration**: AI-powered trading analysis
- **Chart Integration**: Visual trade analysis
- **Portfolio Tracking**: Multi-asset management
- **Risk Management**: Position sizing tools
- **Performance Reports**: Detailed analytics reports

### Crypto Trading Ready
- **Flexible Pricing**: Handles any price range ($0.0001 to $100,000+)
- **Unit Flexibility**: Supports fractional units and large quantities
- **Market Cap Agnostic**: Works with any asset size
- **Precision Handling**: Accurate calculations for all price levels

## 📝 License

This project is for personal use. All trading data remains private and local.

## 🤝 Contributing

This is a personal trading tool. For questions or suggestions, please open an issue in the repository.

---

**Built with Electron, React, TypeScript, and Node.js**
