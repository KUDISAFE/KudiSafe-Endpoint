# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Auth**: JWT (bcryptjs + jsonwebtoken)
- **File uploads**: multer

## Project: KudiSafe

KudiSafe is a full-stack Nigerian fintech + secure vault platform with:
- User/Admin authentication (JWT)
- Wallet system (Naira + BTC + USDT)
- Vault system (money, file, combined)
- File vault with optional self-destruct
- KYC verification system
- Ajo/Contribution circles
- Referral system (5% rewards)
- Admin dashboard with analytics
- 2% withdrawal fee on all withdrawals

### Admin Credentials
- Email: admin@kudisafe.com
- Password: Admin@KudiSafe2024

### Withdrawal Fee
- All withdrawals (wallet, vault, ajo): 2% fee automatically deducted
- User receives (amount - 2% fee)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   │   └── src/
│   │       ├── routes/     # auth, users, wallet, vaults, files, kyc, ajo, admin
│   │       └── lib/        # auth.ts (JWT helpers)
│   └── kudisafe/           # React + Vite frontend (main app + admin)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── users.ts    # users + refresh_tokens tables
│           ├── wallets.ts  # wallets table
│           ├── transactions.ts
│           ├── vaults.ts
│           ├── files.ts    # vault_files table
│           ├── kyc.ts      # kyc_records table
│           └── ajo.ts      # ajo_circles, ajo_members, ajo_ratings
├── scripts/                # Utility scripts
│   └── src/
│       └── seed-admin.ts   # Seeds admin user
└── uploads/                # File storage (kyc/, files/)
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Auth: JWT via `src/lib/auth.ts` — requireAuth, requireAdmin middleware
- Routes: auth, users, wallet, vaults, files, kyc, ajo, admin
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)

### `artifacts/kudisafe` (`@workspace/kudisafe`)

React + Vite frontend. All pages and admin dashboard in one artifact.

- Pages: login, register, dashboard, wallet, transactions, vaults, files, kyc, ajo, referrals, profile
- Admin pages: /admin/dashboard, /admin/users, /admin/kyc, /admin/transactions
- `pnpm --filter @workspace/kudisafe run dev` — run the dev server

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- Push migrations: `pnpm --filter @workspace/db run push`
- `pnpm --filter @workspace/db run push-force` — if column conflicts

### `lib/api-spec` (`@workspace/api-spec`)

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `scripts` (`@workspace/scripts`)

- `pnpm --filter @workspace/scripts run seed-admin` — seeds admin user

## Payment Integration

- **Paystack**: Set `PAYSTACK_SECRET_KEY` env var for live payments
- **Flutterwave**: Set `FLUTTERWAVE_SECRET_KEY` env var
- **Crypto**: Simulated addresses — set `COINBASE_COMMERCE_API_KEY` for live

## Environment Variables

- `JWT_SECRET` — JWT access token secret
- `JWT_REFRESH_SECRET` — JWT refresh token secret
- `DATABASE_URL` — automatically provided by Replit
- `PAYSTACK_SECRET_KEY` — Paystack payment gateway
- `FLUTTERWAVE_SECRET_KEY` — Flutterwave payment gateway
- `COINBASE_COMMERCE_API_KEY` — Coinbase Commerce for crypto
