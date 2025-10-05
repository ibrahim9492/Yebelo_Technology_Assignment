function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-4xl mx-auto py-16 px-8">
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 shadow-2xl">
          <div className="mb-8">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Trading Analytics System
            </h1>
            <p className="text-xl text-slate-300">
              Real-time RSI Dashboard with Redpanda, Rust, and Next.js
            </p>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-2xl font-semibold mb-4 text-blue-400">Architecture</h2>
              <div className="space-y-3 text-slate-300">
                <div className="flex items-start gap-3">
                  <span className="text-emerald-400 font-mono">1.</span>
                  <span>CSV Producer streams trade data to Redpanda</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-emerald-400 font-mono">2.</span>
                  <span>Rust consumer calculates 14-period RSI</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-emerald-400 font-mono">3.</span>
                  <span>WebSocket bridge streams to Next.js frontend</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-emerald-400 font-mono">4.</span>
                  <span>Real-time charts with Recharts (BTC, ETH, SOL, MATIC, AVAX)</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-2xl font-semibold mb-4 text-blue-400">Quick Start</h2>
              <div className="space-y-3">
                <div className="bg-slate-950 rounded p-4 font-mono text-sm">
                  <div className="text-slate-400 mb-2"># Start Redpanda</div>
                  <div className="text-emerald-400">make up</div>
                </div>
                <div className="bg-slate-950 rounded p-4 font-mono text-sm">
                  <div className="text-slate-400 mb-2"># Ingest CSV data</div>
                  <div className="text-emerald-400">make ingest</div>
                </div>
                <div className="bg-slate-950 rounded p-4 font-mono text-sm">
                  <div className="text-slate-400 mb-2"># Run Rust RSI consumer</div>
                  <div className="text-emerald-400">make run-backend</div>
                </div>
                <div className="bg-slate-950 rounded p-4 font-mono text-sm">
                  <div className="text-slate-400 mb-2"># Start dashboard</div>
                  <div className="text-emerald-400">make web</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-2xl font-semibold mb-4 text-blue-400">Dashboard Features</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 rounded p-4">
                  <div className="text-emerald-400 font-semibold mb-2">Token Selector</div>
                  <div className="text-sm text-slate-300">Switch between 5 tokens</div>
                </div>
                <div className="bg-slate-950 rounded p-4">
                  <div className="text-blue-400 font-semibold mb-2">Price Chart</div>
                  <div className="text-sm text-slate-300">Real-time line chart</div>
                </div>
                <div className="bg-slate-950 rounded p-4">
                  <div className="text-amber-400 font-semibold mb-2">RSI Indicator</div>
                  <div className="text-sm text-slate-300">14-period with 30/70 lines</div>
                </div>
                <div className="bg-slate-950 rounded p-4">
                  <div className="text-red-400 font-semibold mb-2">Live Signals</div>
                  <div className="text-sm text-slate-300">Overbought/Oversold alerts</div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-600 to-emerald-600 rounded-lg p-6 text-center">
              <p className="text-lg font-semibold mb-2">Dashboard running at:</p>
              <p className="text-2xl font-mono font-bold">http://localhost:3000</p>
              <p className="text-sm mt-2 opacity-90">(After running the commands above)</p>
            </div>

            <div className="text-center text-slate-400 text-sm">
              <p>Redpanda Console: <span className="text-blue-400 font-mono">http://localhost:8080</span></p>
              <p className="mt-2">See README.md for full documentation</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
