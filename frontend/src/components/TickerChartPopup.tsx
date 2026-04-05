import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Loader2 } from 'lucide-react';

interface ChartDataPoint {
  timestamp: number;
  price: number;
}

interface TickerChartPopupProps {
  symbol: string;
  position: { x: number; y: number };
  onClose: () => void;
}

const TickerChartPopup = ({ symbol, position, onClose }: TickerChartPopupProps) => {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/market/chart/${symbol}`
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch chart data');
        }
        
        const data = await response.json();
        setChartData(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        console.error('Error fetching chart data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [symbol]);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Calculate price change
  const priceChange = chartData.length > 0 
    ? ((chartData[chartData.length - 1].price - chartData[0].price) / chartData[0].price) * 100
    : 0;

  const isPositive = priceChange >= 0;

  return (
    <div
      className="fixed z-50 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl p-4 animate-in fade-in slide-in-from-top-2 duration-200"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translateX(-50%)',
        width: '400px',
        maxWidth: '90vw'
      }}
      onMouseEnter={() => {}}
      onMouseLeave={onClose}
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-white font-bold text-lg">{symbol}</h3>
          <p className="text-slate-400 text-sm">24 Hour Chart</p>
        </div>
        {!loading && !error && (
          <div className={`text-right ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
            <div className="text-2xl font-bold">
              {isPositive ? '+' : ''}{priceChange.toFixed(2)}%
            </div>
            <div className="text-xs text-slate-400">24h change</div>
          </div>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      )}

      {error && (
        <div className="flex items-center justify-center h-48 text-red-400">
          <p>Failed to load chart data</p>
        </div>
      )}

      {!loading && !error && chartData.length > 0 && (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData}>
            <defs>
              <linearGradient id={`gradient-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                <stop 
                  offset="5%" 
                  stopColor={isPositive ? '#10b981' : '#ef4444'} 
                  stopOpacity={0.3}
                />
                <stop 
                  offset="95%" 
                  stopColor={isPositive ? '#10b981' : '#ef4444'} 
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="timestamp" 
              tickFormatter={formatTime}
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              domain={['auto', 'auto']}
              tickFormatter={formatPrice}
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              width={60}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                fontSize: '12px'
              }}
              labelFormatter={formatTime}
              formatter={(value: number) => [`$${formatPrice(value)}`, 'Price']}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke={isPositive ? '#10b981' : '#ef4444'}
              strokeWidth={2}
              dot={false}
              fill={`url(#gradient-${symbol})`}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      <div className="mt-2 text-xs text-slate-500 text-center">
        Hover to keep open • Move away to close
      </div>
    </div>
  );
};

export default TickerChartPopup;
