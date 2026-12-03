# Library Desk

Circulation & catalog for a small team: a React front end, an Express API and a PostgreSQL database.

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer

## Setup

1. Create a database: `createdb library_desk`
2. API (`server/`):
   - copy `.env.example` to `.env` and set `DATABASE_URL`
   - `npm install`
   - `npm run db:setup` (creates the tables and sample data)
   - `npm run dev` (API on http://localhost:5101)
3. Web app (`client/`):
   - `npm install`
   - `npm run dev`, then open http://localhost:5173

## Project layout

```
server/
  db/            schema, sample data, setup script
  src/
    routes/      URL → controller
    controllers/ request handling
    models/      SQL queries
    middleware/  validation, 404 and error handling
client/
  src/
    pages/       one file per screen
    components/  shared UI
    lib/         API client and formatting helpers
```
