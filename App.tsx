
import React, { useState, useEffect, useCallback } from 'react';
import { fetchKlines } from './services/binance';
import { PriceChart } from './components/PriceChart';
import { PairSelector } from './components/PairSelector';
import { Statistics } from './components/Statistics';
import { AIInsights } from './components/AIInsights';
import { RatioData, IndicatorData, MarketStats } from './types';
import { Activity, BarChart3, Info } from 'lucide-react';

const App: React.FC = () => {
  const [assetA, setAssetA] = useState('BTCUSDT');
  const [assetB, setAssetB] = useState('ETHUSDT');
  const [smaPeriod, setSmaPeriod] = useState(20);
  const [threshold, setThreshold] = useState(2.0);
  // Rename state setter to avoid conflict with global setInterval
  const [interval, setChartInterval] = useState('4h');
  const [loading, setLoading] = useState(false);

  const [ratioData, setRatioData] = useState<RatioData[]>([]);
  const [smaData, setSmaData] = useState<IndicatorData[]>([]);
  const [upperBound, setUpperBound] = useState<IndicatorData[]>([]);
  const [lowerBound, setLowerBound] = useState<IndicatorData[]>([]);
  const [marketStats, setMarketStats] = useState<MarketStats | null>(null);

  const calculateIndicators = useCallback((rData: RatioData[]) => {
    if (!rData || rData.length < smaPeriod) {
      setMarketStats(null);
      return;
    }

    const smas: IndicatorData[] = [];
    const uppers: IndicatorData[] = [];
    const lowers: IndicatorData[] = [];

    for (let i = smaPeriod - 1; i < rData.length; i++) {
      const slice = rData.slice(i - (smaPeriod - 1), i + 1);
      const values = slice.map(d => d.value);
      const sum = values.reduce((a, b) => a + b, 0);
      const avg = sum / smaPeriod;

      // Variance/StdDev for Bands
      const squareDiffs = values.map(v => Math.pow(v - avg, 2));
      const variance = squareDiffs.reduce((a, b) => a + b, 0) / smaPeriod;
      const stdDev = Math.sqrt(variance);

      smas.push({ time: rData[i].time, value: avg });
      uppers.push({ time: rData[i].time, value: avg + (stdDev * threshold) });
      lowers.push({ time: rData[i].time, value: avg - (stdDev * threshold) });

      if (i === rData.length - 1) {
        const currentRatio = rData[i].value;
        const zScore = stdDev === 0 ? 0 : (currentRatio - avg) / stdDev;
        let signal: 'LONG' | 'SHORT' | 'NEUTRAL' = 'NEUTRAL';
        
        if (zScore > threshold) signal = 'SHORT';
        else if (zScore < -threshold) signal = 'LONG';

        setMarketStats({
          currentRatio,
          sma: avg,
          standardDeviation: stdDev,
          zScore,
          signal
        });
      }
    }

    setSmaData(smas);
    setUpperBound(uppers);
    setLowerBound(lowers);
  }, [smaPeriod, threshold]);

  const updateData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const [klineA, klineB] = await Promise.all([
        fetchKlines(assetA, interval),
        fetchKlines(assetB, interval)
      ]);

      if (!klineA || !klineB || !klineA.length || !klineB.length) {
        setLoading(false);
        return;
      }

      // Find common timestamps and calculate ratio
      const commonData: RatioData[] = [];
      const klineAMap = new Map(klineA.map(k => [k.time, k.close]));

      klineB.forEach(kB => {
        const closeA = klineAMap.get(kB.time);
        if (closeA !== undefined) {
          commonData.push({
            time: kB.time,
            value: closeA / kB.close
          });
        }
      });

      // Sort by time to ensure lightweight-charts doesn't complain
      commonData.sort((a, b) => a.time - b.time);

      setRatioData(commonData);
      calculateIndicators(commonData);
    } catch (error) {
      console.error("Data update failed", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    updateData();
    const refreshTime = interval === '1w' ? 3600000 : 60000; // Less frequent for weekly
    // Fix: Use window.setInterval to clearly reference the global timer function
    const intervalId = window.setInterval(updateData, refreshTime); 
    // Fix: Use window.clearInterval to properly clean up the timer ID
    return () => window.clearInterval(intervalId);
  }, [assetA, assetB, smaPeriod, threshold, interval]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white leading-none">Gemini PairPulse</h1>
            <span className="text-xs text-slate-500 font-medium">REAL-TIME PAIR TRADING ANALYTICS</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
            <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></div>
            <span className="text-[10px] text-slate-300 font-bold uppercase">
              {loading ? 'Fetching...' : `Binance Live (${interval})`}
            </span>
          </div>
          <button className="text-slate-400 hover:text-white transition-colors">
            <Info className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-8 space-y-6 overflow-y-auto custom-scrollbar">
        {/* Statistics Bar */}
        <Statistics stats={marketStats} assetA={assetA} assetB={assetB} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chart Section */}
          <div className="lg:col-span-8 space-y-6">
            <PriceChart 
              data={ratioData} 
              smaData={smaData} 
              upperBound={upperBound} 
              lowerBound={lowerBound} 
            />
            
            <AIInsights stats={marketStats} assetA={assetA} assetB={assetB} />
          </div>

          {/* Config Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <PairSelector 
              assetA={assetA}
              assetB={assetB}
              smaPeriod={smaPeriod}
              threshold={threshold}
              interval={interval}
              setAssetA={setAssetA}
              setAssetB={setAssetB}
              setSmaPeriod={setSmaPeriod}
              setThreshold={setThreshold}
              setInterval={setChartInterval}
              onRefresh={updateData}
              loading={loading}
            />

            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-400" />
                Live Feed
              </h3>
              <div className="space-y-4">
                {ratioData.length > 0 ? (
                  ratioData.slice(-5).reverse().map((d, i) => (
                    <div key={i} className="flex justify-between items-center text-sm border-b border-slate-700/50 pb-2">
                      <span className="text-slate-500 font-medium">
                        {interval === '1d' || interval === '1w' 
                          ? new Date(d.time * 1000).toLocaleDateString()
                          : new Date(d.time * 1000).toLocaleTimeString()}
                      </span>
                      <span className="font-mono text-slate-200 bg-slate-900 px-2 py-0.5 rounded">{d.value.toFixed(6)}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 opacity-40">
                    <BarChart3 className="w-8 h-8 mb-2" />
                    <p className="text-center text-xs">Waiting for market data...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 p-6 text-center">
        <p className="text-xs text-slate-500 max-w-2xl mx-auto leading-relaxed">
          Built with React 19, Tailwind CSS, TradingView Lightweight Charts, and Gemini AI. 
          Pair trading involves high risk. This tool is for educational purposes only.
          © {new Date().getFullYear()} PairPulse Systems.
        </p>
      </footer>
    </div>
  );
};

export default App;
