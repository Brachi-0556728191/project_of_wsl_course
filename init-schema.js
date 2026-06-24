const { Client } = require('pg');

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    await client.query('CREATE TABLE IF NOT EXISTS "User" (id text primary key, name text not null, "createdAt" timestamp with time zone not null default now())');
    await client.query('CREATE TABLE IF NOT EXISTS "Game" (id text primary key, name text not null, status text not null default \'WAITING\', "createdAt" timestamp with time zone not null default now())');
    await client.query('CREATE TABLE IF NOT EXISTS "GameParticipant" (id text primary key, "userId" text not null, "gameId" text not null, role text not null default \'PLAYER\', score integer not null default 0, "createdAt" timestamp with time zone not null default now(), constraint "GameParticipant_userId_gameId_key" unique ("userId", "gameId"))');
    await client.query('ALTER TABLE "GameParticipant" ADD CONSTRAINT "GameParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"(id)');
    await client.query('ALTER TABLE "GameParticipant" ADD CONSTRAINT "GameParticipant_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"(id)');
    console.log('schema ready');
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
