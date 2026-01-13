
import React, { useEffect, useRef } from 'react';
import * as LightweightCharts from 'lightweight-charts';
import { RatioData, IndicatorData } from '../types';

interface PriceChartProps {
  data: RatioData[];
  smaData: IndicatorData[];
  upperBound: IndicatorData[];
  lowerBound: IndicatorData[];
}

export const PriceChart: React.FC<PriceChartProps> = ({ data, smaData, upperBound, lowerBound }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<LightweightCharts.IChartApi | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const handleResize = () => {
      if (chartRef.current && chartContainerRef.current) {
        chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    // Create the chart instance
    const chart = LightweightCharts.createChart(chartContainerRef.current, {
      layout: {
        background: { 
          type: LightweightCharts.ColorType.Solid, 
          color: '#1e293b' 
        },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#334155' },
        horzLines: { color: '#334155' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 500,
      timeScale: {
        borderColor: '#334155',
      },
    });

    // Fix: Use addSeries with the specific series type constant as required in newer versions of lightweight-charts
    const ratioSeries = chart.addSeries(LightweightCharts.LineSeries, {
      color: '#3b82f6',
      lineWidth: 2,
    });

    // Fix: Using addSeries instead of the deprecated addLineSeries
    const smaSeries = chart.addSeries(LightweightCharts.LineSeries, {
      color: '#eab308',
      lineWidth: 1,
      lineStyle: LightweightCharts.LineStyle.Solid,
    });

    // Fix: Using addSeries instead of the deprecated addLineSeries
    const upperSeries = chart.addSeries(LightweightCharts.LineSeries, {
      color: '#ef4444',
      lineWidth: 1,
      lineStyle: LightweightCharts.LineStyle.Dashed,
    });

    // Fix: Using addSeries instead of the deprecated addLineSeries
    const lowerSeries = chart.addSeries(LightweightCharts.LineSeries, {
      color: '#22c55e',
      lineWidth: 1,
      lineStyle: LightweightCharts.LineStyle.Dashed,
    });

    chartRef.current = chart;
    
    // Set Data if available - Fix: cast to any to satisfy strict Time type compatibility
    if (data && data.length > 0) ratioSeries.setData(data as any);
    if (smaData && smaData.length > 0) smaSeries.setData(smaData as any);
    if (upperBound && upperBound.length > 0) upperSeries.setData(upperBound as any);
    if (lowerBound && lowerBound.length > 0) lowerSeries.setData(lowerBound as any);

    chart.timeScale().fitContent();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data, smaData, upperBound, lowerBound]);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-slate-700 bg-slate-800">
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
        <h3 className="font-semibold text-slate-200">Pair Ratio Analysis</h3>
        <div className="flex gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-blue-500"></span> 
            <span className="text-slate-400">Ratio</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-yellow-500"></span> 
            <span className="text-slate-400">SMA</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-red-500"></span> 
            <span className="text-slate-400">Overbought</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-green-500"></span> 
            <span className="text-slate-400">Oversold</span>
          </span>
        </div>
      </div>
      <div ref={chartContainerRef} className="w-full" />
    </div>
  );
};
