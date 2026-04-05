import { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import TickerChartPopup from './TickerChartPopup';

interface PriceData {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  type: 'crypto' | 'traditional';
}

const TickerBar = () => {
  const [prices, setPrices] = useState<PriceData[]>([]);
  const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });
  const tickerRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout>();

  const fetchPrices = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/market/prices`);
      const data = await response.json();
      setPrices(data.prices);
    } catch (error) {
      console.error('Failed to fetch prices:', error);
    }
  };

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleMouseEnter = (symbol: string, event: React.MouseEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setPopupPosition({
      x: rect.left + rect.width / 2,
      y: rect.bottom + 10
    });
    
    // Delay showing popup to avoid flickering
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredSymbol(symbol);
    }, 300);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setHoveredSymbol(null);
  };

  const formatPrice = (price: number, type: string) => {
    if (type === 'traditional' && price < 10) {
      return price.toFixed(4);
    }
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Duplicate prices for seamless scrolling
  const duplicatedPrices = [...prices, ...prices];

  return (
    <>
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5"></div>
        
        <div 
          ref={tickerRef}
          className="flex gap-8 py-3 animate-scroll"
          style={{
            width: 'max-content',
            animation: 'scroll 60s linear infinite'
          }}
        >
          {duplicatedPrices.map((item, index) => (
            <div
              key={`${item.symbol}-${index}`}
              className="flex items-center gap-3 px-4 hover:bg-white/5 rounded-lg transition-all cursor-pointer group"
              onMouseEnter={(e) => handleMouseEnter(item.symbol, e)}
              onMouseLeave={handleMouseLeave}
            >
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm group-hover:text-blue-400 transition-colors">
                  {item.symbol}
                </span>
                <span className="text-slate-400 text-xs hidden sm:inline">
                  {item.name}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="font-mono text-white text-sm font-semibold">
                  ${formatPrice(item.price, item.type)}
                </span>
                
                <div className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
                  item.change24h >= 0 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  {item.change24h >= 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  <span>
                    {item.change24h >= 0 ? '+' : ''}
                    {item.change24h.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {hoveredSymbol && (
        <TickerChartPopup
          symbol={hoveredSymbol}
          position={popupPosition}
          onClose={() => setHoveredSymbol(null)}
        />
      )}

      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </>
  );
};

export default TickerBar;
