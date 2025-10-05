'use client';

import { useState, useEffect } from 'react';
import TokenSelector from '@/components/TokenSelector';
import PriceChart from '@/components/PriceChart';
import RsiChart from '@/components/RsiChart';
import { RsiData, ChartDataPoint } from '@/types';

const TOKENS = ['BTC', 'ETH', 'SOL', 'MATIC', 'AVAX'];

export default function Home() {
  const [selectedToken, setSelectedToken] = useState<string>('BTC');
  const [chartData, setChartData] = useState<Record<string, ChartDataPoint[]>>({
    BTC: [],
    ETH: [],
    SOL: [],
    MATIC: [],
    AVAX: [],
  });
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: NodeJS.Timeout;

    const connect = () => {
      try {
        ws = new WebSocket('ws://localhost:3001');

        ws.onopen = () => {
          console.log('WebSocket connected');
          setIsConnected(true);
        };

        ws.onmessage = (event) => {
          try {
            const data: RsiData = JSON.parse(event.data);
            console.log('📊 Received RSI data:', {
              token: data.token,
              price: data.price,
              rsi: data.rsi.toFixed(2),
              timestamp: new Date(data.timestamp).toLocaleTimeString()
            });

            setChartData((prev) => {
              const tokenData = prev[data.token] || [];
              const newPoint: ChartDataPoint = {
                timestamp: new Date(data.timestamp).toLocaleTimeString(),
                price: data.price,
                rsi: data.rsi,
              };

              const updatedData = [...tokenData, newPoint];
              if (updatedData.length > 50) {
                updatedData.shift();
              }

              return {
                ...prev,
                [data.token]: updatedData,
              };
            });
          } catch (error) {
            console.error('Error parsing message:', error);
          }
        };

        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
        };

        ws.onclose = () => {
          console.log('WebSocket disconnected');
          setIsConnected(false);
          reconnectTimer = setTimeout(connect, 3000);
        };
      } catch (error) {
        console.error('Connection error:', error);
        reconnectTimer = setTimeout(connect, 3000);
      }
    };

    connect();

    return () => {
      if (ws) {
        ws.close();
      }
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
    };
  }, []);

  const currentData = chartData[selectedToken] || [];
  const latestData = currentData[currentData.length - 1];

  return (
    <main className="min-h-screen bg-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Trading Analytics Dashboard
              </h1>
              <p className="text-slate-400">Real-time RSI indicators powered by Redpanda</p>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full ${
                  isConnected ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              />
              <span className="text-sm text-slate-400">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        </header>

        <div className="mb-6">
          <TokenSelector
            tokens={TOKENS}
            selectedToken={selectedToken}
            onSelectToken={setSelectedToken}
          />
        </div>

        {latestData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
              <div className="text-sm text-slate-400 mb-1">Current Price</div>
              <div className="text-3xl font-bold text-white">
                ${latestData.price.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>

            <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
              <div className="text-sm text-slate-400 mb-1">Current RSI</div>
              <div
                className={`text-3xl font-bold ${
                  latestData.rsi >= 70
                    ? 'text-red-500'
                    : latestData.rsi <= 30
                    ? 'text-emerald-500'
                    : 'text-amber-500'
                }`}
              >
                {latestData.rsi.toFixed(2)}
              </div>
            </div>

            <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
              <div className="text-sm text-slate-400 mb-1">Signal</div>
              <div className="text-3xl font-bold">
                {latestData.rsi >= 70 ? (
                  <span className="text-red-500">Overbought</span>
                ) : latestData.rsi <= 30 ? (
                  <span className="text-emerald-500">Oversold</span>
                ) : (
                  <span className="text-amber-500">Neutral</span>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
            <h2 className="text-xl font-semibold text-white mb-4">Price Chart</h2>
            <PriceChart data={currentData} token={selectedToken} />
          </div>

          <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
            <h2 className="text-xl font-semibold text-white mb-4">RSI Indicator</h2>
            <RsiChart data={currentData} />
          </div>
        </div>
      </div>
    </main>
  );
}
