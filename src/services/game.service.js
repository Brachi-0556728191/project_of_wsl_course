// const { Client } = require('pg');
const { randomUUID } = require('crypto');

class GameService {
  constructor(client) {
    this.client = client;
  }

  async joinGame(userId, gameId) {
    const existingGame = await this.client.query(
      'SELECT id, status FROM "Game" WHERE id = $1',
      [gameId]
    );

    if (existingGame.rowCount === 0) {
      throw new Error('Game not found');
    }

    const game = existingGame.rows[0];

    if (game.status !== 'WAITING') {
      throw new Error('Game already started');
    }

    const existingParticipant = await this.client.query(
      'SELECT id FROM "GameParticipant" WHERE "userId" = $1 AND "gameId" = $2',
      [userId, gameId]
    );

    if (existingParticipant.rowCount > 0) {
      throw new Error('User already joined');
    }

    // const created = await this.client.query(
    //   'INSERT INTO "GameParticipant" ("userId", "gameId", role, score, "createdAt") VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP) RETURNING id, "userId", "gameId", role, score, "createdAt"',
    //   [userId, gameId, 'PLAYER', 0]
    // );
    const participantId = randomUUID();

const created = await this.client.query(
  'INSERT INTO "GameParticipant" (id, "userId", "gameId", role, score, "createdAt") VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP) RETURNING id, "userId", "gameId", role, score, "createdAt"',
  [participantId, userId, gameId, 'PLAYER', 0]
);

    return created.rows[0];
  }
}

module.exports = { GameService };
