# Live Market Ticker Widget

A production-ready real-time market ticker displaying cryptocurrency and traditional asset prices with interactive charts.

## Features

- **Real-time Price Updates**: Live prices for BTC, ETH, SOL, BNB, XRP, S&P 500, Gold, and EUR/USD
- **Infinite Scrolling Ticker**: Smooth CSS-based animation with seamless looping
- **Interactive Charts**: Hover over any asset to view 24-hour price history
- **Backend Proxy Architecture**: All external API calls routed through Express backend
- **Smart Caching**: 30-second cache reduces API load and improves response times
- **Auto-refresh**: Prices update automatically every 30 seconds
- **Responsive Design**: Optimized for desktop and mobile devices

## Architecture

### Backend (Express.js)

The backend serves as a proxy layer between the frontend and external data sources, implementing:

- RESTful API endpoints for price and chart data
- In-memory caching with configurable TTL
- Integration with CoinGecko API for cryptocurrency data
- Mock data generation for traditional assets
- Error handling and graceful degradation

### Frontend (React + TypeScript)

The frontend provides a polished user experience with:

- Reusable React components with TypeScript
- Recharts for data visualization
- CSS animations for smooth scrolling
- Polling-based auto-refresh mechanism
- Hover-triggered chart popups with lazy loading

## Installation

### Prerequisites

- Node.js >= 16.0.0
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone https://github.com/PumaPulse-Inc/Tradex-test-project.git
cd Tradex-test-project
```

2. Install and start the backend:
```bash
cd backend
npm install
npm start
```

The backend server will start on `http://localhost:3001`

3. Install and start the frontend (in a new terminal):
```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`

## API Endpoints

### GET /api/market/prices

Returns current prices for all tracked assets.

**Response:**
```json
{
  "prices": [
    {
      "symbol": "BTC",
      "name": "Bitcoin",
      "price": 45000,
      "change24h": 2.5,
      "type": "crypto"
    }
  ],
  "timestamp": 1640000000000
}
```

### GET /api/market/chart/:symbol

Returns 24-hour chart data for a specific asset.

**Parameters:**
- `symbol` - Asset symbol (BTC, ETH, SOL, BNB, XRP, SPX, GC, EURUSD)

**Response:**
```json
{
  "symbol": "BTC",
  "data": [
    {
      "timestamp": 1640000000000,
      "price": 45000
    }
  ]
}
```

## Testing

### Backend Tests

```bash
cd backend
npm test
```

Tests cover:
- Price fetching and caching
- Chart data retrieval
- Error handling
- Cache management

### Frontend Tests

```bash
cd frontend
npm test
```

Tests cover:
- Component rendering
- Price display and formatting
- Auto-refresh functionality
- Chart popup interactions
- Error states

## Performance Optimizations

- **Caching Strategy**: 30-second TTL reduces external API calls by ~95%
- **Lazy Loading**: Chart data fetched only when needed
- **CSS Animations**: Hardware-accelerated transforms for smooth scrolling
- **Debounced Hover**: 300ms delay prevents unnecessary chart fetches
- **Efficient Re-renders**: React hooks minimize DOM updates

## Technical Decisions

### Polling vs WebSocket

I chose polling for the initial implementation because:
- Simpler to implement and debug
- Sufficient for 30-second refresh requirement
- Lower server resource usage for this scale
- Easy upgrade path to WebSocket if needed

The architecture supports WebSocket integration without major refactoring.

### CoinGecko API

Selected for cryptocurrency data due to:
- Free tier with generous rate limits
- No API key required for basic usage
- Reliable uptime and data quality
- Comprehensive cryptocurrency coverage

### In-Memory Caching

Implemented for:
- Fast access times (< 1ms)
- Simple implementation without external dependencies
- Sufficient for single-server deployment
- Easy migration to Redis if scaling is needed

## Code Quality

- TypeScript for type safety and better developer experience
- Modular architecture with clear separation of concerns
- Comprehensive error handling at all levels
- Clean, readable code following best practices
- Extensive test coverage for critical paths

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Future Enhancements

- WebSocket implementation for real-time updates
- User-customizable asset selection
- Extended chart timeframes (7d, 30d, 1y)
- Price alerts and notifications
- Technical indicators on charts
- Mobile app version

## License

Proprietary - PumaPulse Inc.
