# Game Join Service

A simple Node.js application using Prisma ORM, PostgreSQL, and Docker Compose.

## Features
- Creates a user and a waiting game
- Joins the user into the game through a service layer
- Uses Prisma migrations and automatic startup in Docker

## Requirements
- Docker
- Docker Compose
- Node.js 20+

## Local setup
```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
node src/main.js
```

## Docker run
```bash
docker compose up --build
```

Expected output:
```text
Success: User joined game
```
