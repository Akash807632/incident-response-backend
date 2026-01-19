# Incident Response Backend – Phase 1

Secure REST API backend for a real-time incident response platform.

## Tech Stack

- Node.js + Express
- PostgreSQL + Prisma ORM
- JWT authentication
- bcrypt password hashing
- Docker (PostgreSQL)
- Postman for API testing

## Features (Phase 1)

- User registration and login with JWT tokens
- Secure password storage using bcrypt
- Auth-protected incident creation and listing
- Health check endpoint (`/health`)

## Getting Started

```bash
git clone https://github.com/Akash807632/incident-response-backend.git
cd incident-response-backend
npm install


## Phase 2 – Real-Time Messaging (Backend)

Added real-time incident chat on top of Phase 1 API.

### New Tech

- Socket.IO for WebSocket communication
- Express + HTTP server integration
- Room-based broadcasting per incident

### New Data Model

- `Message` (Prisma):
  - `content`
  - `incidentId` → relates to `Incident`
  - `userId` → relates to `User`
  - `createdAt`

### New Endpoints

- `POST /api/messages`
  - Auth: Bearer JWT required
  - Body:
    ```json
    {
      "incidentId": "<incident-id>",
      "content": "Message text"
    }
    ```
  - Persists the message and emits a `new-message` Socket.IO event to room `incident:<incidentId>`.

### Socket.IO Events

- From client to server:
  - `join-incident` → join room `incident:<incidentId>`
  - `leave-incident` → leave that room

- From server to client:
  - `new-message` → sent when a message is created for that incident
