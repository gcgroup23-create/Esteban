
import React from 'react';
import { SYMBOLS } from '../services/binance';
import { Settings, RefreshCw, Clock } from 'lucide-react';

interface PairSelectorProps {
  assetA: string;
  assetB: string;
  smaPeriod: number;
  threshold: number;
  interval: string;
  setAssetA: (s: string) => void;
  setAssetB: (s: string) => void;
  setSmaPeriod: (n: number) => void;
  setThreshold: (n: number) => void;
  setInterval: (s: string) => void;
  onRefresh: () => void;
  loading: boolean;
}

export const PairSelector: React.FC<PairSelectorProps> = ({
  assetA, assetB, smaPeriod, threshold, interval,
  setAssetA, setAssetB, setSmaPeriod, setThreshold, setInterval,
  onRefresh, loading
}) => {
  const timeframes = [
    { label: '4h', value: '4h' },
    { label: 'Daily', value: '1d' },
    { label: 'Weekly', value: '1w' },
  ];

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-bold flex items-center gap-2 text-white">
          <Settings className="w-5 h-5 text-blue-400" />
          Model Configuration
        </h2>
        <button 
          onClick={onRefresh}
          disabled={loading}
          className={`p-2 rounded-lg bg-blue-600 hover:bg-blue-500 transition-colors disabled:opacity-50 ${loading ? 'animate-spin' : ''}`}
        >
          <RefreshCw className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* Timeframe Selector */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
          <Clock className="w-3.5 h-3.5" />
          Candle Timeframe
        </label>
        <div className="grid grid-cols-3 gap-2 p-1 bg-slate-900 rounded-lg border border-slate-700">
          {timeframes.map((tf) => (
            <button
              key={tf.value}
              onClick={() => setInterval(tf.value)}
              className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                interval === tf.value 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-400">Primary Asset (Base)</label>
          <select 
            value={assetA}
            onChange={(e) => setAssetA(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            {SYMBOLS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-400">Secondary Asset (Quote)</label>
          <select 
            value={assetB}
            onChange={(e) => setAssetB(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            {SYMBOLS.filter(s => s !== assetA).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-700">
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-slate-400">SMA Lookback Period</label>
            <span className="text-blue-400 text-sm font-bold">{smaPeriod}</span>
          </div>
          <input 
            type="range" 
            min="5" 
            max="100" 
            value={smaPeriod}
            onChange={(e) => setSmaPeriod(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-slate-400">Std Dev Threshold (σ)</label>
            <span className="text-blue-400 text-sm font-bold">{threshold.toFixed(1)}</span>
          </div>
          <input 
            type="range" 
            min="0.5" 
            max="3.0" 
            step="0.1"
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      </div>

      <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
        <p className="text-xs text-slate-500 italic leading-relaxed">
          Pairs trading is a market-neutral strategy. Signals are generated when the ratio deviates significantly from its moving average. Use higher timeframes (1D, 1W) for stronger, long-term convergence trends.
        </p>
      </div>
    </div>
  );
};
