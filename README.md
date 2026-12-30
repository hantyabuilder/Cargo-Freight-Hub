
Freightos Clone — Multimodal Freight Marketplace & Embedded Insurance

A Go + Node.js/TypeScript monorepo following the architectural structure in freightosclone.txt (6,600-file blueprint, 33 batches).

Monorepo Architecture

text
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
  insurance-core/       # Go: actuarial matrix, commodity risk multiplier, STP auto-approval
  booking-ledger/       # Go: MAWB Mod-7 pool, booking saga orchestrator
  data-layer/
    postgres/           # SQL migrations 001–010 (org, RBAC, ports, quotes, bookings, policies, ledger, credit, autobid, audit)
    clickhouse/         # Rate history analytics schema
    redis/              # Atomic Lua scripts (slot lock & sliding window rate limit)
  api-gateway/          # Node.js / TypeScript: REST API gateway + WAF + OFAC geo-IP + ONE Record + live demo engine
apps/
  web-portal/           # Next.js App Router: Dashboard, Multimodal Search, Spot Radar, Checkout, Shipments, Insurance
Use code with caution.

Implementation Status (Phase 1 — Foundation & Vertical Slice)

• Monorepo & Infra: go.work, package.json, pnpm-workspace.yaml, turbo.json, tsconfig.base.json, .golangci.yml, docker-compose.local.yml, Makefile
• Shared Contracts: 6 .proto files + ts-sdk (api_types.ts, webhook_signatures.ts)
• Core Go: core/kernel/ & core/models/ (typed canonical structs & concurrency primitives)
• Data Layer: Postgres migrations 001–010, ClickHouse 001, and Redis Lua scripts (lua_atomic_slot_lock.lua, lua_rate_sliding_window.lua)
• Go Microservices: routing-engine, pricing-engine, spot-discount, insurance-core, booking-ledger
• API Gateway (Runnable on Node.js 22 without external dependencies):
	• GET /healthz
	• POST /v1/rates/search (multimodal rates + volumetric calc + embedded insurance quote)
	• GET /v1/spot-discounts (filter by origin/destination/minDiscountPct)
	• POST /v1/bookings (atomic booking + MAWB Mod-7 + optional 1-click insurance COI + idempotency key)
	• GET /v1/bookings
	• GET/POST /logistics-objects (IATA ONE Record prototype)
• Web Portal: Next.js App Router structure & search/spot radar/checkout components per the blueprint

Running Locally


API Gateway (Node.js 22+ & TypeScript)

bash
npm install
npm run dev:gateway
# run tests & typecheck:
npm run typecheck:gateway
npm run test:gateway
Use code with caution.

Local Infrastructure (Docker)

bash
make up
Use code with caution.

Go Microservices (requires Go 1.23+)

bash
make go-test
make go-vet
Use code with caution.
Note: The full plan in freightosclone.txt covers 6,600 files (including 300+ airline/ocean carrier/trucking connectors across Waves 1–56). This phase focuses on a real, tested implementation of the core foundation (Batch 1 + API Gateway + Web Portal skeleton) so it can be run immediately and expanded incrementally by module.
