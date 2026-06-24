require('dotenv').config();

const { randomUUID } = require('crypto');
const { Client } = require('pg');
const { GameService } = require('./services/game.service');

async function main() {

  async function ensureSchema(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS "User" (
      id text PRIMARY KEY,
      name text NOT NULL,
      "createdAt" timestamptz NOT NULL DEFAULT now()
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS "Game" (
      id text PRIMARY KEY,
      name text NOT NULL,
      status text NOT NULL DEFAULT 'WAITING',
      "createdAt" timestamptz NOT NULL DEFAULT now()
    )
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS "GameParticipant" (
      id text PRIMARY KEY,
      "userId" text NOT NULL,
      "gameId" text NOT NULL,
      role text NOT NULL DEFAULT 'PLAYER',
      score integer NOT NULL DEFAULT 0,
      "createdAt" timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT "GameParticipant_userId_gameId_key"
      UNIQUE ("userId","gameId")
    )
  `);

  await client.query(`
    ALTER TABLE "GameParticipant"
    DROP CONSTRAINT IF EXISTS "GameParticipant_userId_fkey"
  `);

  await client.query(`
    ALTER TABLE "GameParticipant"
    ADD CONSTRAINT "GameParticipant_userId_fkey"
    FOREIGN KEY ("userId")
    REFERENCES "User"(id)
  `).catch(() => {});

  await client.query(`
    ALTER TABLE "GameParticipant"
    DROP CONSTRAINT IF EXISTS "GameParticipant_gameId_fkey"
  `);

  await client.query(`
    ALTER TABLE "GameParticipant"
    ADD CONSTRAINT "GameParticipant_gameId_fkey"
    FOREIGN KEY ("gameId")
    REFERENCES "Game"(id)
  `).catch(() => {});
}



  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  const gameService = new GameService(client);

  try {
    await client.connect();

    await ensureSchema(client);

    // const userResult = await client.query(
    //   'INSERT INTO "User" (name, "createdAt") VALUES ($1, CURRENT_TIMESTAMP) RETURNING id, name',
    //   ['Alice']
    // );
const userId = randomUUID();

const userResult = await client.query(
  'INSERT INTO "User" (id, name, "createdAt") VALUES ($1, $2, CURRENT_TIMESTAMP) RETURNING id, name',
  [userId, 'Alice']
);

    const user = userResult.rows[0];

    // const gameResult = await client.query(
    //   'INSERT INTO "Game" (name, status, "createdAt") VALUES ($1, $2, CURRENT_TIMESTAMP) RETURNING id, name, status',
    //   ['Quick Match', 'WAITING']
    // );
    const gameId = randomUUID();

const gameResult = await client.query(
  'INSERT INTO "Game" (id, name, status, "createdAt") VALUES ($1, $2, $3, CURRENT_TIMESTAMP) RETURNING id, name, status',
  [gameId, 'Quick Match', 'WAITING']
);

    const game = gameResult.rows[0];

    await gameService.joinGame(user.id, game.id);
    console.log('Success: User joined game');
  } catch (error) {
    console.log(error.message);
  } finally {
    await client.end();
  }
}

main();
