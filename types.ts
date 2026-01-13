
export interface KlineData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface RatioData {
  time: number;
  value: number;
}

export interface IndicatorData {
  time: number;
  value: number;
}

export interface PairInfo {
  assetA: string;
  assetB: string;
}

export interface MarketStats {
  currentRatio: number;
  sma: number;
  standardDeviation: number;
  zScore: number;
  signal: 'LONG' | 'SHORT' | 'NEUTRAL';
}
