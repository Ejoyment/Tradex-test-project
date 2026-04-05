const https = require('https');

const CACHE_DURATION = 30000;
const cache = {
  prices: { data: null, timestamp: 0 },
  charts: new Map()
};

const CRYPTO_SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP'];
const TRADITIONAL_SYMBOLS = {
  'SPX': 'S&P 500',
  'GC': 'Gold',
  'EURUSD': 'EUR/USD'
};

const fetchData = (url) => {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error('Invalid JSON response'));
        }
      });
    }).on('error', reject);
  });
};

const getLivePrices = async (req, res) => {
  try {
    const now = Date.now();
    
    if (cache.prices.data && (now - cache.prices.timestamp) < CACHE_DURATION) {
      return res.json(cache.prices.data);
    }

    const cryptoIds = CRYPTO_SYMBOLS.map(s => s.toLowerCase()).join(',');
    const cryptoUrl = `https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,ripple&vs_currencies=usd&include_24hr_change=true`;
    
    const cryptoData = await fetchData(cryptoUrl);
    
    const prices = [];
    
    const cryptoMap = {
      'bitcoin': 'BTC',
      'ethereum': 'ETH',
      'solana': 'SOL',
      'binancecoin': 'BNB',
      'ripple': 'XRP'
    };
    
    Object.entries(cryptoMap).forEach(([id, symbol]) => {
      if (cryptoData[id]) {
        prices.push({
          symbol,
          name: symbol,
          price: cryptoData[id].usd,
          change24h: cryptoData[id].usd_24h_change || 0,
          type: 'crypto'
        });
      }
    });
    
    prices.push(
      {
        symbol: 'SPX',
        name: 'S&P 500',
        price: 5234.18,
        change24h: 0.45 + (Math.random() - 0.5) * 0.2,
        type: 'traditional'
      },
      {
        symbol: 'GC',
        name: 'Gold',
        price: 2043.50,
        change24h: -0.23 + (Math.random() - 0.5) * 0.2,
        type: 'traditional'
      },
      {
        symbol: 'EURUSD',
        name: 'EUR/USD',
        price: 1.0876,
        change24h: 0.12 + (Math.random() - 0.5) * 0.1,
        type: 'traditional'
      }
    );

    cache.prices = {
      data: { prices, timestamp: now },
      timestamp: now
    };

    res.json({ prices, timestamp: now });
  } catch (error) {
    console.error('Error fetching live prices:', error);
    res.status(500).json({ 
      error: 'Failed to fetch market data',
      message: error.message 
    });
  }
};

const getChartData = async (req, res) => {
  try {
    const { symbol } = req.params;
    const now = Date.now();
    
    const cached = cache.charts.get(symbol);
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      return res.json(cached.data);
    }

    let chartData;
    
    if (CRYPTO_SYMBOLS.includes(symbol)) {
      const coinMap = {
        'BTC': 'bitcoin',
        'ETH': 'ethereum',
        'SOL': 'solana',
        'BNB': 'binancecoin',
        'XRP': 'ripple'
      };
      
      const coinId = coinMap[symbol];
      const url = `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=1&interval=hourly`;
      
      const data = await fetchData(url);
      
      chartData = {
        symbol,
        data: data.prices.map(([timestamp, price]) => ({
          timestamp,
          price
        }))
      };
    } else {
      chartData = generateMockChartData(symbol);
    }

    cache.charts.set(symbol, {
      data: chartData,
      timestamp: now
    });

    res.json(chartData);
  } catch (error) {
    console.error(`Error fetching chart data for ${req.params.symbol}:`, error);
    res.status(500).json({ 
      error: 'Failed to fetch chart data',
      message: error.message 
    });
  }
};

const generateMockChartData = (symbol) => {
  const now = Date.now();
  const data = [];
  const basePrice = symbol === 'SPX' ? 5234 : symbol === 'GC' ? 2043 : 1.0876;
  const volatility = symbol === 'SPX' ? 50 : symbol === 'GC' ? 20 : 0.01;
  
  for (let i = 24; i >= 0; i--) {
    const timestamp = now - (i * 3600000);
    const randomWalk = (Math.random() - 0.5) * volatility;
    const price = basePrice + randomWalk;
    data.push({ timestamp, price });
  }
  
  return { symbol, data };
};

const clearCache = (req, res) => {
  cache.prices = { data: null, timestamp: 0 };
  cache.charts.clear();
  res.json({ message: 'Cache cleared successfully' });
};

module.exports = {
  getLivePrices,
  getChartData,
  clearCache
};
