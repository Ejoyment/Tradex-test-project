# Quick Start Guide

## Running the Application

### 1. Start the Backend

```bash
cd backend
npm install
npm start
```

Server runs on `http://localhost:3001`

### 2. Start the Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Application runs on `http://localhost:5173`

### 3. View the Ticker

Navigate to `http://localhost:5173` and log in to see the live market ticker at the top of the dashboard.

## Running Tests

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

## API Testing

Test the backend endpoints directly:

```bash
curl http://localhost:3001/api/market/prices

curl http://localhost:3001/api/market/chart/BTC
```

## Features to Test

1. **Scrolling Ticker**: Watch the ticker scroll automatically
2. **Price Updates**: Wait 30 seconds to see prices refresh
3. **Hover Charts**: Hover over any asset to see the 24h chart
4. **Responsive Design**: Resize the browser window
5. **Error Handling**: Stop the backend to see error states

## Troubleshooting

**Port already in use**:
- Backend: Change `PORT` in `backend/.env`
- Frontend: Vite will automatically suggest an alternative port

**API rate limiting**:
- CoinGecko free tier has rate limits
- The 30-second cache helps prevent hitting limits
- Wait a minute if you see rate limit errors

**Tests failing**:
- Ensure no other instances are running
- Clear node_modules and reinstall if needed
- Check Node.js version (requires >= 16.0.0)
