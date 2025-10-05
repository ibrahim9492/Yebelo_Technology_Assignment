import { Kafka } from 'kafkajs';
import fs from 'fs';
import csv from 'csv-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const kafka = new Kafka({
  clientId: 'trade-producer',
  brokers: ['localhost:19092'],
  retry: {
    initialRetryTime: 300,
    retries: 10
  }
});

const producer = kafka.producer();

async function createTopic() {
  const admin = kafka.admin();
  await admin.connect();

  try {
    const topics = await admin.listTopics();
    if (!topics.includes('trade-data')) {
      await admin.createTopics({
        topics: [{
          topic: 'trade-data',
          numPartitions: 3,
          replicationFactor: 1
        }]
      });
      console.log('✓ Created topic: trade-data');
    } else {
      console.log('✓ Topic trade-data already exists');
    }
  } catch (error) {
    console.error('Error creating topic:', error);
  } finally {
    await admin.disconnect();
  }
}

async function streamCSVToKafka() {
  const csvPath = path.join(__dirname, '../data/trades_data.csv');

  if (!fs.existsSync(csvPath)) {
    console.error(`Error: CSV file not found at ${csvPath}`);
    process.exit(1);
  }

  await producer.connect();
  console.log('✓ Producer connected to Redpanda');

  let count = 0;
  const batchSize = 10;
  let batch = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', async (row) => {
        const trade = {
          timestamp: row.timestamp,
          token: row.token,
          price: parseFloat(row.price),
          volume: parseFloat(row.volume)
        };

        batch.push({
          topic: 'trade-data',
          messages: [{
            key: trade.token,
            value: JSON.stringify(trade)
          }]
        });

        if (batch.length >= batchSize) {
          const currentBatch = [...batch];
          batch = [];

          try {
            await producer.sendBatch({ topicMessages: currentBatch });
            count += currentBatch.length;
            console.log(`Sent ${count} trades...`);
          } catch (error) {
            console.error('Error sending batch:', error);
          }
        }
      })
      .on('end', async () => {
        if (batch.length > 0) {
          try {
            await producer.sendBatch({ topicMessages: batch });
            count += batch.length;
          } catch (error) {
            console.error('Error sending final batch:', error);
          }
        }

        console.log(`\n✓ Finished: ${count} total trades sent to Redpanda`);
        await producer.disconnect();
        resolve();
      })
      .on('error', (error) => {
        console.error('Error reading CSV:', error);
        reject(error);
      });
  });
}

async function main() {
  console.log('Starting Trade Data Producer...\n');

  try {
    await createTopic();
    await streamCSVToKafka();
    console.log('\n✓ Producer completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

main();
