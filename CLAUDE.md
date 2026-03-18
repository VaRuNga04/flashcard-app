# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Flashcard app for studying and memorizing concepts. Users browse decks, pick a deck, and study cards (front/back flip).

## Data Storage

- **Primary storage:** Local CSV file with minimal schema: `deck,front,back`
- **No database** — CSV is the source of truth locally
- **Google Sheets sync:** Two-way sync between local CSV and a Google Sheet
  - Syncs automatically on server startup
  - Manual sync via a "Sync" button in the UI
  - No periodic/background sync

## Architecture

```
Google Sheets  <──sync──>  Local CSV  <──reads──  Server  ──serves──>  UI
```

- Data layer is abstracted so CSV read/write and Sheets sync are separate concerns
- Decks are derived by grouping cards by the `deck` column in the CSV

## Development

```bash
npm run install:all   # Install root + client dependencies
npm run dev           # Start both server (3001) and client (5173) concurrently
npm run server        # Server only
npm run client        # Client only
```

- **Server:** Express API at `localhost:3001` — routes in `server/routes/`, CSV logic in `server/services/csv.js`
- **Client:** React + Vite at `localhost:5173` — proxies `/api` to the server
- **Data file:** `server/data/flashcards.csv`
