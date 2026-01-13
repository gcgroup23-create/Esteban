
import React from 'react';
import { MarketStats } from '../types';
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';

interface StatisticsProps {
  stats: MarketStats | null;
  assetA: string;
  assetB: string;
}

export const Statistics: React.FC<StatisticsProps> = ({ stats, assetA, assetB }) => {
  if (!stats) return null;

  const getSignalColor = () => {
    if (stats.signal === 'LONG') return 'text-green-500 bg-green-500/10 border-green-500/20';
    if (stats.signal === 'SHORT') return 'text-red-500 bg-red-500/10 border-red-500/20';
    return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
  };

  const getSignalIcon = () => {
    if (stats.signal === 'LONG') return <TrendingUp className="w-5 h-5" />;
    if (stats.signal === 'SHORT') return <TrendingDown className="w-5 h-5" />;
    return <Minus className="w-5 h-5" />;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Current Ratio</p>
        <p className="text-2xl font-bold text-white">{stats.currentRatio.toFixed(6)}</p>
        <p className="text-[10px] text-slate-400 mt-1">{assetA} / {assetB}</p>
      </div>

      <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Spread SMA</p>
        <p className="text-2xl font-bold text-yellow-500">{stats.sma.toFixed(6)}</p>
        <p className="text-[10px] text-slate-400 mt-1">Lookback average</p>
      </div>

      <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Z-Score</p>
        <div className="flex items-center gap-2">
          <p className={`text-2xl font-bold ${Math.abs(stats.zScore) > 1.5 ? 'text-orange-400' : 'text-slate-200'}`}>
            {stats.zScore.toFixed(2)}
          </p>
          <div className="h-1.5 w-16 bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500" 
              style={{ width: `${Math.min(100, (Math.abs(stats.zScore) / 3) * 100)}%` }}
            ></div>
          </div>
        </div>
        <p className="text-[10px] text-slate-400 mt-1">Deviations from mean</p>
      </div>

      <div className={`p-5 rounded-xl border flex flex-col justify-center ${getSignalColor()}`}>
        <p className="text-xs font-semibold uppercase tracking-wider mb-1 opacity-70">Trading Signal</p>
        <div className="flex items-center gap-2">
          {getSignalIcon()}
          <p className="text-2xl font-black">{stats.signal}</p>
        </div>
        <p className="text-[10px] mt-1 font-medium">
          {stats.signal === 'LONG' ? `Buy ${assetA} / Sell ${assetB}` : 
           stats.signal === 'SHORT' ? `Sell ${assetA} / Buy ${assetB}` : 
           'No significant deviation'}
        </p>
      </div>
    </div>
  );
};
