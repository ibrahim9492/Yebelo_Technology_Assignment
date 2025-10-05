.PHONY: up ingest ingest-live run-backend web stop clean help

help:
	@echo "Available commands:"
	@echo "  make up           - Start Redpanda and Redpanda Console"
	@echo "  make ingest       - Run CSV producer to stream trades to Redpanda"
	@echo "  make ingest-live  - Run continuous producer for live data generation"
	@echo "  make run-backend  - Run Rust consumer to compute RSI"
	@echo "  make web          - Start Next.js frontend and WebSocket bridge"
	@echo "  make stop         - Stop all Docker containers"
	@echo "  make clean        - Stop containers and remove volumes"

up:
	@echo "Starting Redpanda and Redpanda Console..."
	docker-compose up -d
	@echo "Waiting for Redpanda to be ready..."
	@sleep 10
	@echo "✓ Redpanda Console available at http://localhost:8080"

ingest:
	@echo "Installing producer dependencies..."
	cd producer && npm install
	@echo "Starting CSV ingestion..."
	cd producer && node node_producer.js

ingest-live:
	@echo "Installing producer dependencies..."
	cd producer && npm install
	@echo "Starting continuous live data generation..."
	@echo "Press Ctrl+C to stop"
	cd producer && node continuous_producer.js

run-backend:
	@echo "Building and running Rust consumer..."
	cd rust-consumer && cargo run --release

web:
	@echo "Installing web dependencies..."
	cd web && npm install
	@echo "Starting WebSocket bridge..."
	@cd web && node server.js &
	@sleep 3
	@echo "Starting Next.js frontend..."
	cd web && npm run dev

stop:
	@echo "Stopping Docker containers..."
	docker-compose down

clean:
	@echo "Cleaning up..."
	docker-compose down -v
	@echo "✓ Cleanup complete"
