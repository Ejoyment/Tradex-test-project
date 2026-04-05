const marketController = require('../controllers/marketController');

// Mock https module
jest.mock('https', () => ({
  get: jest.fn()
}));

const https = require('https');

describe('Market Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {};
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };
    jest.clearAllMocks();
  });

  describe('getLivePrices', () => {
    it('should return live prices for all assets', async () => {
      // Mock CoinGecko API response
      const mockCryptoData = {
        bitcoin: { usd: 45000, usd_24h_change: 2.5 },
        ethereum: { usd: 3000, usd_24h_change: 1.8 },
        solana: { usd: 100, usd_24h_change: -0.5 },
        binancecoin: { usd: 350, usd_24h_change: 0.3 },
        ripple: { usd: 0.6, usd_24h_change: -1.2 }
      };

      https.get.mockImplementation((url, callback) => {
        const mockResponse = {
          on: jest.fn((event, handler) => {
            if (event === 'data') {
              handler(JSON.stringify(mockCryptoData));
            }
            if (event === 'end') {
              handler();
            }
            return mockResponse;
          })
        };
        callback(mockResponse);
        return { on: jest.fn() };
      });

      await marketController.getLivePrices(req, res);

      expect(res.json).toHaveBeenCalled();
      const response = res.json.mock.calls[0][0];
      
      expect(response.prices).toBeDefined();
      expect(response.prices.length).toBeGreaterThan(0);
      expect(response.timestamp).toBeDefined();
      
      // Check crypto assets
      const btc = response.prices.find(p => p.symbol === 'BTC');
      expect(btc).toBeDefined();
      expect(btc.price).toBe(45000);
      expect(btc.change24h).toBe(2.5);
      expect(btc.type).toBe('crypto');
      
      // Check traditional assets exist
      const spx = response.prices.find(p => p.symbol === 'SPX');
      expect(spx).toBeDefined();
      expect(spx.type).toBe('traditional');
    });

    it('should use cached data when available', async () => {
      // First call
      const mockCryptoData = {
        bitcoin: { usd: 45000, usd_24h_change: 2.5 },
        ethereum: { usd: 3000, usd_24h_change: 1.8 },
        solana: { usd: 100, usd_24h_change: -0.5 },
        binancecoin: { usd: 350, usd_24h_change: 0.3 },
        ripple: { usd: 0.6, usd_24h_change: -1.2 }
      };

      https.get.mockImplementation((url, callback) => {
        const mockResponse = {
          on: jest.fn((event, handler) => {
            if (event === 'data') {
              handler(JSON.stringify(mockCryptoData));
            }
            if (event === 'end') {
              handler();
            }
            return mockResponse;
          })
        };
        callback(mockResponse);
        return { on: jest.fn() };
      });

      await marketController.getLivePrices(req, res);
      const firstCallCount = https.get.mock.calls.length;

      // Second call (should use cache)
      await marketController.getLivePrices(req, res);
      const secondCallCount = https.get.mock.calls.length;

      // Should not make additional API call
      expect(secondCallCount).toBe(firstCallCount);
    });
  });

  describe('getChartData', () => {
    beforeEach(() => {
      req.params = { symbol: 'BTC' };
    });

    it('should return chart data for crypto symbols', async () => {
      const mockChartData = {
        prices: [
          [1640000000000, 45000],
          [1640003600000, 45100],
          [1640007200000, 45200]
        ]
      };

      https.get.mockImplementation((url, callback) => {
        const mockResponse = {
          on: jest.fn((event, handler) => {
            if (event === 'data') {
              handler(JSON.stringify(mockChartData));
            }
            if (event === 'end') {
              handler();
            }
            return mockResponse;
          })
        };
        callback(mockResponse);
        return { on: jest.fn() };
      });

      await marketController.getChartData(req, res);

      expect(res.json).toHaveBeenCalled();
      const response = res.json.mock.calls[0][0];
      
      expect(response.symbol).toBe('BTC');
      expect(response.data).toBeDefined();
      expect(Array.isArray(response.data)).toBe(true);
      expect(response.data.length).toBeGreaterThan(0);
      expect(response.data[0]).toHaveProperty('timestamp');
      expect(response.data[0]).toHaveProperty('price');
    });

    it('should return mock data for traditional symbols', async () => {
      req.params.symbol = 'SPX';

      await marketController.getChartData(req, res);

      expect(res.json).toHaveBeenCalled();
      const response = res.json.mock.calls[0][0];
      
      expect(response.symbol).toBe('SPX');
      expect(response.data).toBeDefined();
      expect(response.data.length).toBeGreaterThan(0);
    });
  });

  describe('clearCache', () => {
    it('should clear the cache successfully', () => {
      marketController.clearCache(req, res);

      expect(res.json).toHaveBeenCalledWith({
        message: 'Cache cleared successfully'
      });
    });
  });
});
