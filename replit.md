# Nyumba Yanga Workspace

## Overview

Nyumba Yanga - Zambia's all-in-one housing platform. "Housing Made Simple."

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Build**: esbuild (CJS bundle)

## Project: Nyumba Yanga

A full-stack Zambian housing platform with:
- Property listings (rent, buy, student housing)
- Property Reels video feed (TikTok-style)
- Services marketplace (builders, housekeepers, architects, plumbers, movers, cleaners, painters)
- Architectural housing plans marketplace
- Smart location info (nearby schools, hospitals, malls)
- Landlord & tenant direct communication (hybrid model - no agent requirement)
- All prices in ZMW (Zambian Kwacha)
- Targeting Lusaka, Kitwe, Ndola, Livingstone and other Zambian cities

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (properties, services, reels, stats)
│   └── nyumba-yanga/       # React + Vite frontend (preview at /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── properties.ts
│           ├── service_providers.ts
│           ├── reels.ts
│           └── housing_plans.ts
├── scripts/
│   └── src/seed.ts         # Database seed script
```

## Database Tables
- `properties` - All property listings (rent/buy/student)
- `service_providers` - Builders, housekeepers, architects, plumbers, movers, etc.
- `reels` - Property video reels for the discovery feed
- `housing_plans` - Architectural house plan marketplace

## API Routes
- `GET /api/properties` - List properties (filter by type, location, price, bedrooms)
- `GET /api/properties/featured` - Featured properties for home page
- `GET /api/properties/:id` - Single property detail
- `POST /api/properties` - Create property listing
- `GET /api/services` - Service providers (filter by category)
- `GET /api/services/:id` - Single service provider
- `GET /api/reels` - Property reels (filter by category)
- `GET /api/housing-plans` - Architectural plans
- `GET /api/stats` - Platform statistics
- `GET /api/users/profile` - User profile

## Seed Data
Run: `pnpm --filter @workspace/scripts run seed`

## Key Features
- ZMW currency throughout
- Verified landlord/provider badges
- Student-friendly housing category
- Nearby amenities (schools, hospitals, malls)
- University distances shown
- Zambian city names (Lusaka, Kabulonga, Ibex Hill, Kitwe, etc.)
