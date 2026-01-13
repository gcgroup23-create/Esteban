
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { MarketStats } from '../types';
import { Sparkles, Loader2 } from 'lucide-react';

interface AIInsightsProps {
  stats: MarketStats | null;
  assetA: string;
  assetB: string;
}

export const AIInsights: React.FC<AIInsightsProps> = ({ stats, assetA, assetB }) => {
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const generateInsight = async () => {
    if (!stats) return;
    setLoading(true);
    try {
      // Fix: Use the required named parameter initialization for GoogleGenAI
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Analyze the following pair trading situation:
        Pair: ${assetA} vs ${assetB}
        Current Ratio: ${stats.currentRatio}
        Moving Average (SMA): ${stats.sma}
        Z-Score (Deviations): ${stats.zScore}
        Suggested Signal: ${stats.signal}

        Provide a concise, professional trading commentary (max 3 sentences) explaining the risk and potential mean reversion scenario for these specific crypto assets.
      `;

      // Fix: Correct usage of generateContent with model and contents properties
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      // Fix: Access .text as a property, not a method, as per guidelines
      setInsight(response.text || 'Unable to generate analysis.');
    } catch (error) {
      setInsight('AI analysis currently unavailable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (stats) {
      generateInsight();
    }
  }, [stats?.signal, assetA, assetB]);

  return (
    <div className="bg-gradient-to-br from-indigo-900/40 to-slate-800 p-6 rounded-xl border border-indigo-500/30 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Sparkles className="w-16 h-16 text-indigo-400" />
      </div>
      
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-5 h-5 text-indigo-400" />
        <h3 className="font-bold text-indigo-100">Gemini Strategy Insights</h3>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 text-slate-400 animate-pulse">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Gemini is analyzing the convergence patterns...</span>
        </div>
      ) : (
        <p className="text-slate-300 text-sm leading-relaxed">
          {insight || "Awaiting market data to provide strategic insights..."}
        </p>
      )}
    </div>
  );
};
