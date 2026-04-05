import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TickerBar from '../TickerBar';

// Mock fetch
global.fetch = vi.fn();

describe('TickerBar', () => {
  const mockPrices = {
    prices: [
      {
        symbol: 'BTC',
        name: 'Bitcoin',
        price: 45000,
        change24h: 2.5,
        type: 'crypto'
      },
      {
        symbol: 'ETH',
        name: 'Ethereum',
        price: 3000,
        change24h: -1.2,
        type: 'crypto'
      },
      {
        symbol: 'SPX',
        name: 'S&P 500',
        price: 5234.18,
        change24h: 0.45,
        type: 'traditional'
      }
    ],
    timestamp: Date.now()
  };

  beforeEach(() => {
    vi.useFakeTimers();
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => mockPrices
    });
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it('should render ticker bar with prices', async () => {
    render(<TickerBar />);

    await waitFor(() => {
      expect(screen.getByText('BTC')).toBeInTheDocument();
    }, { timeout: 10000 });
    
    expect(screen.getByText('ETH')).toBeInTheDocument();
    expect(screen.getByText('SPX')).toBeInTheDocument();
  });

  it('should display price and change percentage', async () => {
    render(<TickerBar />);

    await waitFor(() => {
      expect(screen.getByText('$45,000.00')).toBeInTheDocument();
    }, { timeout: 10000 });
    
    expect(screen.getByText('+2.50%')).toBeInTheDocument();
  });

  it('should show positive change in green', async () => {
    render(<TickerBar />);

    await waitFor(() => {
      const btcChange = screen.getByText('+2.50%');
      expect(btcChange).toBeInTheDocument();
      expect(btcChange.parentElement).toHaveClass('text-green-400');
    }, { timeout: 10000 });
  });

  it('should show negative change in red', async () => {
    render(<TickerBar />);

    await waitFor(() => {
      const ethChange = screen.getByText('-1.20%');
      expect(ethChange).toBeInTheDocument();
      expect(ethChange.parentElement).toHaveClass('text-red-400');
    }, { timeout: 10000 });
  });

  it('should fetch prices on mount', async () => {
    render(<TickerBar />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/market/prices')
      );
    }, { timeout: 10000 });
  });

  it('should refresh prices every 30 seconds', async () => {
    render(<TickerBar />);

    // Initial fetch
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    }, { timeout: 10000 });

    // Fast-forward 30 seconds
    vi.advanceTimersByTime(30000);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    }, { timeout: 10000 });

    // Fast-forward another 30 seconds
    vi.advanceTimersByTime(30000);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(3);
    }, { timeout: 10000 });
  });

  it('should handle fetch errors gracefully', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    (global.fetch as any).mockRejectedValue(new Error('Network error'));

    render(<TickerBar />);

    await waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith(
        'Failed to fetch prices:',
        expect.any(Error)
      );
    }, { timeout: 10000 });

    consoleError.mockRestore();
  });

  it('should format traditional asset prices correctly', async () => {
    render(<TickerBar />);

    await waitFor(() => {
      expect(screen.getByText('$5,234.18')).toBeInTheDocument();
    }, { timeout: 10000 });
  });

  it('should duplicate prices for seamless scrolling', async () => {
    render(<TickerBar />);

    await waitFor(() => {
      const btcElements = screen.getAllByText('BTC');
      expect(btcElements.length).toBeGreaterThan(1);
    }, { timeout: 10000 });
  });
});
