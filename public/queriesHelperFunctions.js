const pool = require("../db/pool");

function cleanInput(name, developers, genres) {
  const gameName = name.trim();
  const devNames = developers.map((dev) => dev.trim()).filter(Boolean);
  const genreNames = genres.map((genre) => genre.trim()).filter(Boolean);

  if (!gameName || !devNames.length || !genreNames.length) {
    throw new Error("A game needs a name, a developer and a genre");
  }

  return { gameName, devNames, genreNames };
}

async function linkGame(client, gameId, devNames, genreNames) {
  for (const devName of devNames) {
    const { rows } = await client.query(
      "INSERT INTO developer (name) VALUES ($1) ON CONFLICT (LOWER(name)) DO UPDATE SET name = developer.name RETURNING id",
      [devName],
    );
    await client.query(
      "INSERT INTO game_developer (game_id, developer_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [gameId, rows[0].id],
    );
  }

  for (const genreName of genreNames) {
    const { rows } = await client.query(
      "INSERT INTO genre (name) VALUES ($1) ON CONFLICT (LOWER(name)) DO UPDATE SET name = genre.name RETURNING id",
      [genreName],
    );
    await client.query(
      "INSERT INTO game_genre (game_id, genre_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [gameId, rows[0].id],
    );
  }
}

async function withTransaction(work) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { cleanInput, linkGame, withTransaction };
