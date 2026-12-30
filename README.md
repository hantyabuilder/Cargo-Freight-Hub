# LastMinuteCargo — Multimodal Freight Marketplace, Last-Minute Air Cargo Deals & Embedded Insurance

Go + Node.js/TypeScript monorepo for multimodal freight procurement, last-minute air cargo spot capacity discovery, and embedded cargo insurance.

## Monorepo Architecture

```text
core/
  kernel/               # Runtime, config, telemetry, rate limiter, circuit breaker, audit, idempotency, event bus
  models/               # Canonical data models (shipment, piece, commodity, incoterms, airports, seaports, rate cards, booking, policy)
shared/
  contracts/
    proto/              # gRPC contracts (routing, pricing, insurance, booking, spot_radar, ledger)
    ts-sdk/             # TypeScript API types & HMAC-SHA256 webhook verification
services/
  routing-engine/       # Go: directed multigraph, Dijkstra cost/time, Yen K-shortest, HTTP API
  pricing-engine/       # Go: IATA volumetric, W/M LCL, weight breaks, surcharges, FX, all-in aggregator
  spot-discount/        # Go: last-minute discount detector, auto-bid rule matcher
  insurance-core/       # Go: actuarial matrices, commodity risk multipliers, STP auto-approval
  booking-ledger/       # Go: MAWB Mod-7 pool, booking saga orchestrator
  data-layer/
    postgres/           # SQL migrations (core schema, quotes, bookings, policies, ledger, admin API connections)
    clickhouse/         # Analytical schemas for rate history
    redis/              # Atomic Lua scripts (slot lock & sliding window rate limit)
  api-gateway/          # Node.js / TypeScript: REST API gateway + WAF + OFAC geo-IP + ONE Record + admin API connections
  connectors-*/         # Go: carrier, ocean, trucking, terminal, and ERP connector adapters
apps/
  web-portal/           # Next.js App Router: Dashboard, Multimodal Search, Spot Radar, Checkout, Shipments, Insurance
  admin-console/        # Next.js App Router: Executive Ops, Risk, Finance, and /api-connections management
```

## Key Features & Endpoints

- **Go Workspace (`go.work`)**: 125 Go modules covering core kernel, pricing, routing, spot-discount, insurance, booking ledger, domain services, connectors, and tests.
- **API Gateway (`services/api-gateway`, Node.js 22+ & TypeScript)**:
  - `GET /healthz`
  - `POST /v1/rates/search` (multimodal rates + volumetric calc + embedded insurance quote)
  - `GET /v1/spot-discounts` (filter by `origin`, `destination`, `minDiscountPct`)
  - `POST /v1/bookings` & `GET /v1/bookings` (atomic booking + MAWB Mod-7 + optional 1-click insurance COI + idempotency key)
  - `GET/POST /logistics-objects` (IATA ONE Record prototype)
  - `GET /v1/admin/api-connections` & `POST /v1/admin/api-connections{/test,/toggle,/delete}` (admin carrier/ERP API connection management)
- **Web Portal & Admin Console**: Next.js portals in `apps/web-portal` and `apps/admin-console` (including `/api-connections` for managing external API credentials and endpoints).

## Prerequisites

- **Go** `1.23+`
- **Node.js** `22.0+`
- **pnpm** `9.15+` (for full monorepo workspace installs) or **npm**
- **Docker & Docker Compose** (for local Postgres, Redis, ClickHouse, and Kafka)

## Getting Started Locally

### 1. Start Local Infrastructure (Docker)
```bash
make up
```

### 2. Run Database Migrations
```bash
make db-migrate
```

### 3. Install Dependencies & Run API Gateway
```bash
npm install
npm run dev:gateway

# Run API Gateway typecheck and integration tests:
npm run typecheck:gateway
npm run test:gateway
```

### 4. Run Web Portal / Admin Console
```bash
pnpm install
pnpm --filter @freightos/web-portal dev
# or for Admin Console:
pnpm --filter @freightos/admin-console dev
```

### 5. Build & Test Go Services
```bash
make go-vet
make go-test
go test ./tests/...
```
