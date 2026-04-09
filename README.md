# YoTalk

Yahoo Messenger-inspired personal chat app. Built with Electron + React + Node.js + Socket.io.

## Quick Start

```bash
# Install dependencies
npm install

# Build shared types
npm run build -w shared

# Seed database (creates 2 users: kva / nguyet, password: yotalk2024)
npm run seed -w server

# Start server
npm run dev:server

# Start client (in another terminal)
npm run dev:client
```

## Tech Stack

- **Desktop**: Electron + React + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + Socket.io
- **Database**: SQLite (via better-sqlite3)
- **State**: Zustand

## Features (Phase 1 - MVP)

- Login (pre-seeded users)
- Buddy list with contact groups
- Presence system (Online, Busy, BRB, Invisible, etc.)
- Custom status text
- 1-1 realtime chat (Yahoo-style text, not bubbles)
- Emoticon codes → animated GIF replacement
- Typing indicator
- Buzz! (window shake + sound + cooldown)

## Project Structure

```
yotalk/
├── server/     # Node.js backend (Express + Socket.io + SQLite)
├── client/     # Electron + React frontend
└── shared/     # Shared types, emoticon engine
```
