# Flashcard App

A flashcard app for studying and memorizing concepts. Browse decks, pick one, and study cards with front/back flip.

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Express.js
- **Data:** Local CSV file with optional Google Sheets two-way sync

## Architecture

```
Google Sheets  <──sync──>  Local CSV  <──reads──  Server  ──serves──>  UI
```

Cards are stored in `server/data/flashcards.csv` with a minimal schema: `deck,front,back`. Decks are derived by grouping cards by the `deck` column.

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

```bash
npm run install:all
```

### Running

```bash
npm run dev        # Start both server and client
npm run server     # Server only (localhost:3001)
npm run client     # Client only (localhost:5173)
```

The client proxies `/api` requests to the server.

## Google Sheets Sync (Optional)

To enable two-way sync with Google Sheets:

1. Create a Google Cloud project and enable the Sheets API
2. Download OAuth credentials and save as `server/data/credentials.json`
3. Configure your Sheet ID in `server/data/config.json`

Sync runs automatically on server startup and can be triggered manually via the "Sync" button in the UI.

## CSV Format

```csv
deck,front,back
JavaScript,What is a closure?,A function that retains access to its outer scope
```

## Project Structure

```
├── client/              # React + Vite frontend
│   └── src/
├── server/
│   ├── data/            # CSV data files
│   ├── routes/          # Express API routes
│   ├── services/        # CSV and sync logic
│   └── index.js         # Server entry point
├── package.json         # Root scripts and server dependencies
└── CLAUDE.md            # AI assistant instructions
```
