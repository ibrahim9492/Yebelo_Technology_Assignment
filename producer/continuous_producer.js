import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'continuous-trade-producer',
  brokers: ['localhost:19092'],
  retry: {
    initialRetryTime: 300,
    retries: 10
  }
});

const producer = kafka.producer();

const TOKENS = ['BTC', 'ETH', 'SOL', 'MATIC', 'AVAX'];

const BASE_PRICES = {
  BTC: 42500,
  ETH: 2250,
  SOL: 98,
  MATIC: 0.85,
  AVAX: 36
};

function generateTrade(token) {
  const basePrice = BASE_PRICES[token];
  const volatility = basePrice * 0.001;
  const change = (Math.random() - 0.5) * 2 * volatility;
  const price = basePrice + change;

  return {
    timestamp: new Date().toISOString(),
    token,
    price: parseFloat(price.toFixed(token === 'MATIC' ? 4 : 2)),
    volume: parseFloat((Math.random() * 100 + 10).toFixed(2))
  };
}

async function streamContinuously() {
  await producer.connect();
  console.log('✓ Continuous producer connected to Redpanda');
  console.log('✓ Generating live trade data...\n');

  let count = 0;

  setInterval(async () => {
    const token = TOKENS[Math.floor(Math.random() * TOKENS.length)];
    const trade = generateTrade(token);

    try {
      await producer.send({
        topic: 'trade-data',
        messages: [{
          key: trade.token,
          value: JSON.stringify(trade)
        }]
      });

      count++;
      console.log(`[${count}] ${trade.token}: $${trade.price} | Volume: ${trade.volume}`);

      BASE_PRICES[token] = trade.price;

    } catch (error) {
      console.error('Error sending trade:', error);
    }
  }, 1000);
}

async function main() {
  console.log('Starting Continuous Trade Producer...\n');

  try {
    await streamContinuously();
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await producer.disconnect();
  process.exit(0);
});

main();
