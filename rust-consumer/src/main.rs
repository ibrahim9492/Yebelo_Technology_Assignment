use anyhow::{Context, Result};
use chrono::{DateTime, Utc};
use rdkafka::{
    consumer::{Consumer, StreamConsumer},
    producer::{FutureProducer, FutureRecord},
    ClientConfig, Message,
};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::time::Duration;
use tracing::{error, info, warn};

#[derive(Debug, Deserialize)]
struct Trade {
    timestamp: String,
    token: String,
    price: f64,
    volume: f64,
}

#[derive(Debug, Serialize)]
struct RsiData {
    timestamp: String,
    token: String,
    price: f64,
    rsi: f64,
}

struct RsiCalculator {
    period: usize,
    prices: Vec<f64>,
}

impl RsiCalculator {
    fn new(period: usize) -> Self {
        Self {
            period,
            prices: Vec::new(),
        }
    }

    fn add_price(&mut self, price: f64) {
        self.prices.push(price);
        if self.prices.len() > self.period + 1 {
            self.prices.remove(0);
        }
    }

    fn calculate(&self) -> Option<f64> {
        if self.prices.len() < self.period + 1 {
            return None;
        }

        let mut gains = Vec::new();
        let mut losses = Vec::new();

        for i in 1..self.prices.len() {
            let change = self.prices[i] - self.prices[i - 1];
            if change > 0.0 {
                gains.push(change);
                losses.push(0.0);
            } else {
                gains.push(0.0);
                losses.push(change.abs());
            }
        }

        let avg_gain: f64 = gains.iter().take(self.period).sum::<f64>() / self.period as f64;
        let avg_loss: f64 = losses.iter().take(self.period).sum::<f64>() / self.period as f64;

        if avg_loss == 0.0 {
            return Some(100.0);
        }

        let rs = avg_gain / avg_loss;
        let rsi = 100.0 - (100.0 / (1.0 + rs));

        Some(rsi)
    }
}

async fn create_topics(brokers: &str) -> Result<()> {
    use rdkafka::admin::{AdminClient, AdminOptions, NewTopic, TopicReplication};
    use rdkafka::client::DefaultClientContext;

    let admin: AdminClient<DefaultClientContext> = ClientConfig::new()
        .set("bootstrap.servers", brokers)
        .create()
        .context("Failed to create admin client")?;

    let topics = vec![NewTopic::new(
        "rsi-data",
        3,
        TopicReplication::Fixed(1),
    )];

    let options = AdminOptions::new().request_timeout(Some(Duration::from_secs(5)));

    match admin.create_topics(&topics, &options).await {
        Ok(results) => {
            for result in results {
                match result {
                    Ok(topic) => info!("✓ Created topic: {}", topic),
                    Err((topic, error)) => {
                        if error.to_string().contains("already exists") {
                            info!("✓ Topic {} already exists", topic);
                        } else {
                            warn!("Error creating topic {}: {}", topic, error);
                        }
                    }
                }
            }
        }
        Err(e) => warn!("Error creating topics: {}", e),
    }

    Ok(())
}

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt::init();

    info!("Starting RSI Consumer...");

    let brokers = "localhost:19092";

    create_topics(brokers).await?;

    let consumer: StreamConsumer = ClientConfig::new()
        .set("group.id", "rsi-consumer-group")
        .set("bootstrap.servers", brokers)
        .set("enable.auto.commit", "true")
        .set("auto.offset.reset", "earliest")
        .set("session.timeout.ms", "6000")
        .create()
        .context("Failed to create consumer")?;

    consumer
        .subscribe(&["trade-data"])
        .context("Failed to subscribe to trade-data topic")?;

    let producer: FutureProducer = ClientConfig::new()
        .set("bootstrap.servers", brokers)
        .set("message.timeout.ms", "5000")
        .create()
        .context("Failed to create producer")?;

    info!("✓ Consumer connected to Redpanda");
    info!("✓ Subscribed to topic: trade-data");
    info!("✓ Producer ready for topic: rsi-data");

    let mut rsi_calculators: HashMap<String, RsiCalculator> = HashMap::new();
    let rsi_period = 14;

    loop {
        match consumer.recv().await {
            Ok(message) => {
                if let Some(payload) = message.payload() {
                    match serde_json::from_slice::<Trade>(payload) {
                        Ok(trade) => {
                            let calculator = rsi_calculators
                                .entry(trade.token.clone())
                                .or_insert_with(|| RsiCalculator::new(rsi_period));

                            calculator.add_price(trade.price);

                            if let Some(rsi) = calculator.calculate() {
                                let rsi_data = RsiData {
                                    timestamp: trade.timestamp,
                                    token: trade.token.clone(),
                                    price: trade.price,
                                    rsi,
                                };

                                let json = serde_json::to_string(&rsi_data)?;

                                let record = FutureRecord::to("rsi-data")
                                    .key(&trade.token)
                                    .payload(&json);

                                match producer.send(record, Duration::from_secs(0)).await {
                                    Ok(_) => {
                                        info!(
                                            "Published RSI: {} | Price: ${:.2} | RSI: {:.2}",
                                            trade.token, trade.price, rsi
                                        );
                                    }
                                    Err((e, _)) => {
                                        error!("Failed to send RSI data: {:?}", e);
                                    }
                                }
                            }
                        }
                        Err(e) => error!("Failed to parse trade: {}", e),
                    }
                }
            }
            Err(e) => error!("Error receiving message: {}", e),
        }
    }
}
