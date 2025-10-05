export interface RsiData {
  timestamp: string;
  token: string;
  price: number;
  rsi: number;
}

export interface ChartDataPoint {
  timestamp: string;
  price: number;
  rsi: number;
}
