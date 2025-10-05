# Trading Analytics - Real-time RSI Dashboard

A full-stack real-time trading analytics project featuring Redpanda streaming, Rust-based RSI calculation, and a Next.js dashboard.

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   CSV Data   │────▶│   Node.js    │────▶│   Redpanda   │────▶│     Rust     │
│ trades_data  │     │   Producer   │     │  trade-data  │     │   Consumer   │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
                                                  │                      │
                                                  │                      ▼
                                                  │             ┌──────────────┐
                                                  │             │   Redpanda   │
                                                  │             │   rsi-data   │
                                                  │             └──────────────┘
                                                  │                      │
                                                  ▼                      ▼
                                           ┌──────────────────────────────────┐
                                           │    WebSocket Bridge + Next.js    │
                                           │         Frontend Dashboard       │
                                           └──────────────────────────────────┘
```

## Tech Stack

- **Message Broker**: Redpanda (Kafka-compatible)
- **Producer**: Node.js + KafkaJS
- **Consumer**: Rust + tokio + rdkafka
- **Frontend**: Next.js + TypeScript + Recharts
- **WebSocket Bridge**: Node.js + ws
- **Orchestration**: Docker Compose

## Project Structure

```
yebelo-rsi-demo/
├── docker-compose.yml          # Redpanda + Redpanda Console
├── Makefile                    # Automation commands
├── README.md                   # This file
├── data/
│   └── trades_data.csv        # Sample trading data
├── producer/
│   ├── package.json
│   └── node_producer.js       # Streams CSV to Redpanda
├── rust-consumer/
│   ├── Cargo.toml
│   └── src/
│       └── main.rs            # Computes RSI & publishes
└── web/
    ├── package.json
    ├── next.config.js
    ├── server.js              # WebSocket bridge
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx       # Main dashboard
        │   └── globals.css
        ├── components/
        │   ├── TokenSelector.tsx
        │   ├── PriceChart.tsx
        │   └── RsiChart.tsx
        └── types/
            └── index.ts
```

## Prerequisites

- Docker & Docker Compose
- Node.js (v18+)
- Rust (latest stable)
- Make

## Quick Start

### 1. Start Redpanda

```bash
make up
```

This starts:
- Redpanda broker on `localhost:19092`
- Redpanda Console on `http://localhost:8080`

Wait ~10 seconds for Redpanda to be fully ready.

### 2. Ingest Trade Data

```bash
make ingest
```

This streams `data/trades_data.csv` to the `trade-data` topic.

### 3. Run RSI Consumer

In a new terminal:

```bash
make run-backend
```

This:
- Consumes from `trade-data`
- Calculates 14-period RSI for each token
- Publishes to `rsi-data` topic

### 4. Start Frontend

In another terminal:

```bash
make web
```

This starts:
- WebSocket bridge on `ws://localhost:3001`
- Next.js dev server on `http://localhost:3000`

Open your browser to `http://localhost:3000` to view the dashboard.

### Alternative: Continuous Live Data

For continuous real-time testing, use the live producer instead of CSV:

```bash
make ingest-live
```

This generates simulated trades every second, perfect for demonstrating WebSocket updates.

## Verification Steps

### 1. Check Redpanda Console

Visit `http://localhost:8080` and verify:
- Topic `trade-data` exists with messages
- Topic `rsi-data` exists with messages

**Expected Output:**
- In Topics section, you should see both `trade-data` and `rsi-data`
- Click on each topic to view messages
- Messages should show JSON formatted trade/RSI data

### 2. Monitor RSI Consumer Logs

You should see output like:

```
Starting RSI Consumer...
✓ Created topic: rsi-data
✓ Consumer connected to Redpanda
✓ Subscribed to topic: trade-data
✓ Producer ready for topic: rsi-data
Published RSI: BTC | Price: $42500.50 | RSI: 52.34
Published RSI: ETH | Price: $2250.75 | RSI: 48.21
Published RSI: SOL | Price: $98.30 | RSI: 45.67
```

**What This Confirms:**
- Rust consumer is successfully reading from `trade-data`
- RSI calculation is working (14-period)
- Messages are being published to `rsi-data`

### 3. Check WebSocket Bridge Logs

When running `make web`, you should see:

```
✓ WebSocket bridge connected to Redpanda
✓ Subscribed to rsi-data topic
Client connected
```

**Browser Console (F12):**
```
WebSocket connected
```

**What This Confirms:**
- WebSocket server is running on port 3001
- Bridge is consuming from `rsi-data` topic
- Frontend is connected to WebSocket

### 4. View Dashboard

The dashboard at `http://localhost:3000` should show:

**Visual Elements:**
- ✅ Token selector buttons (BTC, ETH, SOL, MATIC, AVAX)
- ✅ Green "Connected" indicator (top right)
- ✅ Three metric cards showing:
  - Current Price (in USD)
  - Current RSI (color-coded)
  - Signal Status (Overbought/Oversold/Neutral)
- ✅ Price Chart: Blue line chart with timestamps on X-axis
- ✅ RSI Chart: Orange line with:
  - Red dashed line at 70 (Overbought threshold)
  - Green dashed line at 30 (Oversold threshold)

**Real-time Updates:**
- Charts should update as new data arrives
- Token switching should instantly show that token's data
- RSI values should change color:
  - 🔴 Red when RSI > 70 (Overbought)
  - 🟢 Green when RSI < 30 (Oversold)
  - 🟡 Amber when RSI between 30-70 (Neutral)

**Interactive Testing:**
1. Click different token buttons - charts should update immediately
2. Watch the RSI value in the metric card - it should update in real-time
3. Open browser DevTools console - you should see WebSocket messages
4. If you stop the Rust consumer, the "Connected" indicator should turn red

## Features

### Token Selector
Switch between 5 tokens: BTC, ETH, SOL, MATIC, AVAX

### Real-time Charts
- **Price Chart**: Line chart showing token price over time
- **RSI Chart**: 14-period RSI with reference lines at 30 (oversold) and 70 (overbought)

### Live Metrics
- Current Price
- Current RSI
- Signal Status (color-coded)

### Connection Status
Green indicator when WebSocket is connected

## Technical Details

### RSI Calculation

The Rust consumer implements a standard 14-period RSI:

```
RS = Average Gain / Average Loss
RSI = 100 - (100 / (1 + RS))
```

- RSI > 70: Overbought (red)
- RSI < 30: Oversold (green)
- RSI 30-70: Neutral (amber)

### Data Flow

1. **Producer**: Reads CSV, parses trades, sends to `trade-data`
2. **Rust Consumer**:
   - Subscribes to `trade-data`
   - Maintains price history per token
   - Calculates RSI when 15+ prices available
   - Publishes to `rsi-data`
3. **WebSocket Bridge**: Streams `rsi-data` to connected clients
4. **Frontend**: Receives RSI data, updates charts in real-time

## Cleanup

Stop containers:
```bash
make stop
```

Remove all data:
```bash
make clean
```

## AI Usage Notes

This project was scaffolded and generated using Claude AI (Anthropic). The AI assisted with:

- Project architecture design
- Code generation for all components
- Configuration files (Docker, Next.js, Rust Cargo)
- Integration between Kafka/Redpanda, Rust, and Next.js
- WebSocket bridge implementation
- Chart configuration with Recharts

## Troubleshooting

### Redpanda not starting
- Ensure Docker has enough memory (4GB+ recommended)
- Check logs: `docker-compose logs redpanda`

### Producer can't connect
- Verify Redpanda is running: `docker ps`
- Check broker is accessible: `nc -zv localhost 19092`

### Rust consumer compilation errors
- Update Rust: `rustup update`
- Clean build: `cd rust-consumer && cargo clean && cargo build`

### WebSocket connection failed
- Ensure server.js is running
- Check port 3001 is not in use: `lsof -i :3001`

### No data on charts
- Verify all three services are running (producer, consumer, bridge)
- Check Redpanda Console for messages in topics
- Look for errors in browser console

## License

MIT

## Contributing

This is a demo project. Feel free to fork and modify for your needs.
