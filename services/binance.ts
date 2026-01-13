
import { KlineData } from '../types';

const BINANCE_BASE_URL = 'https://api.binance.com/api/v3';

export const fetchKlines = async (symbol: string, interval: string = '1h', limit: number = 200): Promise<KlineData[]> => {
  try {
    const response = await fetch(
      `${BINANCE_BASE_URL}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch data from Binance');
    
    const data = await response.json();
    return data.map((d: any[]) => ({
      time: Math.floor(d[0] / 1000), // Convert to seconds for lightweight-charts
      open: parseFloat(d[1]),
      high: parseFloat(d[2]),
      low: parseFloat(d[3]),
      close: parseFloat(d[4]),
    }));
  } catch (error) {
    console.error(`Error fetching klines for ${symbol}:`, error);
    return [];
  }
};

export const SYMBOLS = [
  'BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'ADAUSDT', 
  'XRPUSDT', 'DOTUSDT', 'LINKUSDT', 'AVAXUSDT', 'MATICUSDT'
];
