import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import TickerChartPopup from '../TickerChartPopup';

// Mock fetch
global.fetch = vi.fn();

// Mock recharts to avoid rendering issues in tests
vi.mock('recharts', () => ({
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  Tooltip: () => <div data-testid="tooltip" />,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>
}));

describe('TickerChartPopup', () => {
  const mockChartData = {
    symbol: 'BTC',
    data: [
      { timestamp: 1640000000000, price: 45000 },
      { timestamp: 1640003600000, price: 45100 },
      { timestamp: 1640007200000, price: 45200 },
      { timestamp: 1640010800000, price: 45300 }
    ]
  };

  const defaultProps = {
    symbol: 'BTC',
    position: { x: 100, y: 100 },
    onClose: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => mockChartData
    });
  });

  it('should render loading state initially', () => {
    render(<TickerChartPopup {...defaultProps} />);
    
    expect(screen.getByText('BTC')).toBeInTheDocument();
    expect(screen.getByText('24 Hour Chart')).toBeInTheDocument();
  });

  it('should fetch chart data on mount', async () => {
    render(<TickerChartPopup {...defaultProps} />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/market/chart/BTC')
      );
    });
  });

  it('should display chart after loading', async () => {
    render(<TickerChartPopup {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    });
  });

  it('should calculate and display price change', async () => {
    render(<TickerChartPopup {...defaultProps} />);

    await waitFor(() => {
      // Price change: (45300 - 45000) / 45000 * 100 = 0.67%
      expect(screen.getByText(/0\.67%/)).toBeInTheDocument();
    });
  });

  it('should show positive change in green', async () => {
    render(<TickerChartPopup {...defaultProps} />);

    await waitFor(() => {
      const changeElement = screen.getByText(/0\.67%/);
      expect(changeElement.parentElement).toHaveClass('text-green-400');
    });
  });

  it('should show negative change in red', async () => {
    const negativeData = {
      symbol: 'ETH',
      data: [
        { timestamp: 1640000000000, price: 3000 },
        { timestamp: 1640003600000, price: 2950 }
      ]
    };

    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => negativeData
    });

    render(<TickerChartPopup {...defaultProps} symbol="ETH" />);

    await waitFor(() => {
      const changeElement = screen.getByText(/-1\.67%/);
      expect(changeElement.parentElement).toHaveClass('text-red-400');
    });
  });

  it('should handle fetch errors', async () => {
    (global.fetch as any).mockRejectedValue(new Error('Network error'));

    render(<TickerChartPopup {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load chart data')).toBeInTheDocument();
    });
  });

  it('should handle non-ok response', async () => {
    (global.fetch as any).mockResolvedValue({
      ok: false,
      json: async () => ({})
    });

    render(<TickerChartPopup {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load chart data')).toBeInTheDocument();
    });
  });

  it('should position popup correctly', () => {
    const { container } = render(<TickerChartPopup {...defaultProps} />);
    
    const popup = container.firstChild as HTMLElement;
    expect(popup.style.left).toBe('100px');
    expect(popup.style.top).toBe('100px');
    expect(popup.style.transform).toBe('translateX(-50%)');
  });

  it('should call onClose when mouse leaves', async () => {
    const onClose = vi.fn();
    render(<TickerChartPopup {...defaultProps} onClose={onClose} />);

    await waitFor(() => {
      expect(screen.getByText('BTC')).toBeInTheDocument();
    });

    const popup = screen.getByText('BTC').closest('div');
    if (popup) {
      const event = new MouseEvent('mouseleave', { bubbles: true });
      popup.dispatchEvent(event);
      expect(onClose).toHaveBeenCalled();
    }
  });

  it('should display hover instructions', () => {
    render(<TickerChartPopup {...defaultProps} />);
    
    expect(screen.getByText(/Hover to keep open/)).toBeInTheDocument();
  });
});
