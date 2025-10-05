import { WebSocketServer } from 'ws';
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'websocket-bridge',
  brokers: ['localhost:19092'],
  retry: {
    initialRetryTime: 300,
    retries: 10
  }
});

const consumer = kafka.consumer({ groupId: 'websocket-bridge-group' });

const wss = new WebSocketServer({ port: 3001 });

const clients = new Set();

wss.on('connection', (ws) => {
  console.log('Client connected');
  clients.add(ws);

  ws.on('close', () => {
    console.log('Client disconnected');
    clients.delete(ws);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

async function startConsumer() {
  await consumer.connect();
  console.log('✓ WebSocket bridge connected to Redpanda');

  await consumer.subscribe({ topic: 'rsi-data', fromBeginning: false });
  console.log('✓ Subscribed to rsi-data topic');

  await consumer.run({
    eachMessage: async ({ message }) => {
      const data = message.value.toString();

      clients.forEach((client) => {
        if (client.readyState === 1) {
          client.send(data);
        }
      });
    },
  });
}

console.log('Starting WebSocket bridge server on port 3001...');
startConsumer().catch(console.error);
