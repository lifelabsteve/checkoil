# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

CheckOil is a fuel card management web app for tracking monthly usage across two fuel cards. It's a Korean-language application with mobile-first responsive design.

## Development Commands

```bash
# Install all dependencies (root, client, server)
npm run install:all

# Run both frontend and backend in development
npm run dev

# Run only server (backend at localhost:5000)
npm run server:dev

# Run only client (frontend at localhost:5173)
npm run client:dev

# Initialize database (creates SQLite DB with schema)
npm run db:init

# Seed initial data (creates the two fuel cards)
npm run db:seed

# Production server
npm start
```

## Architecture

**Monorepo with separate client/server packages:**
- `/client` - React + Vite frontend (ESM modules)
- `/server` - Express backend with SQLite (better-sqlite3, ESM modules)
- `/database` - SQLite database file location

**Backend layered architecture:**
- `routes/` - Express route definitions
- `controllers/` - Request handlers
- `services/` - Business logic (usageService, rolloverService, emailService, notificationService)
- `config/` - Database, email, scheduler setup
- `models/schema.sql` - Database schema with tables and `v_monthly_balances` view

**Frontend:**
- Single-page app with modal-based interactions
- `/client/src/services/api.js` - Centralized API client
- Components: MonthGrid, MonthCard, UsageModal, RolloverModal, HistoryModal

## Key Business Logic

**Quarter-based rollover constraint:** Rollovers only allowed within same quarter (Q1: Jan-Mar, Q2: Apr-Jun, Q3: Jul-Sep, Q4: Oct-Dec). Check `client/src/utils/quarterUtils.js` and `server/src/services/rolloverService.js`.

**Monthly allocation:** Each card gets its `fuel_cards.default_monthly_liters` (40L; 홍석환 50L from 2026-11) base allocation + any rollover from previous month within same quarter. One-off data changes live in `server/scripts/migrateData.js` (idempotent, runs on every start).

**Balance validation:** Usage records are validated against remaining balance before insert/update in `usageService.js`.

## Database

SQLite with better-sqlite3 (synchronous API). Key tables:
- `fuel_cards` - Card definitions
- `monthly_allocations` - Per-card, per-month allocations (base + rollover)
- `monthly_usage` - Individual usage records (multiple per month allowed)
- `rollovers` - Audit trail of rollover transactions
- `v_monthly_balances` - View computing remaining balance

## Email Notifications

Scheduled via node-cron for 20th and 25th of each month at 09:00 KST. Configure in `server/.env`:
- `EMAIL_USER` / `EMAIL_PASSWORD` - Gmail credentials (requires app password)
- `NOTIFICATION_EMAILS` - Comma-separated recipient list
