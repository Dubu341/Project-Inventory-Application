const pool = require("./pool");
const helpers = require("../public/queriesHelperFunctions");
const NotFoundError = require("../errors/notFoundPage");
const ConflictError = require("../errors/ConflictError");

async function searchGames({ search, dev, genre }) {
  const sql = `
  SELECT
    game.id,
    game.name AS game,
    (SELECT STRING_AGG(developer.name, ', ' ORDER BY developer.name)
       FROM game_developer
       JOIN developer ON developer.id = game_developer.developer_id
      WHERE game_developer.game_id = game.id) AS developers,
    (SELECT STRING_AGG(genre.name, ', ' ORDER BY genre.name)
       FROM game_genre
       JOIN genre ON genre.id = game_genre.genre_id
      WHERE game_genre.game_id = game.id) AS genres
  FROM game
  WHERE ($1::text IS NULL OR game.name ILIKE '%' || $1 || '%')
    AND ($2::int IS NULL OR EXISTS (
          SELECT 1
          FROM game_developer
          WHERE game_developer.game_id = game.id
            AND game_developer.developer_id = $2
        ))
    AND ($3::int IS NULL OR EXISTS (
          SELECT 1
          FROM game_genre
          WHERE game_genre.game_id = game.id
            AND game_genre.genre_id = $3
        ))
  ORDER BY game.name;
`;

  const values = [
    search?.trim() || null,
    Number(dev) || null,
    Number(genre) || null,
  ];

  const { rows } = await pool.query(sql, values);
  return rows;
}

async function addGame(name, developers, genres) {
  const { gameName, devNames, genreNames } = helpers.cleanInput(
    name,
    developers,
    genres,
  );

  return helpers.withTransaction(async (client) => {
    const { rows } = await client.query(
      "INSERT INTO game (name) VALUES ($1) RETURNING id",
      [gameName],
    );
    const gameId = rows[0].id;

    await helpers.linkGame(client, gameId, devNames, genreNames);
  });
}

async function getDevs() {
  const { rows } = await pool.query("SELECT * FROM developer");
  return rows;
}

async function getGenres() {
  const { rows } = await pool.query("SELECT * FROM genre");
  return rows;
}

async function getAllGames() {
  const { rows } = await pool.query(`SELECT * FROM game`);
  return rows;
}

async function updateGame(name, id, developers, genres) {
  const { gameName, devNames, genreNames } = helpers.cleanInput(
    name,
    developers,
    genres,
  );

  return helpers.withTransaction(async (client) => {
    const { rowCount } = await client.query(
      "UPDATE game SET name = $1 WHERE id = $2",
      [gameName, id],
    );

    if (rowCount === 0) {
      throw new NotFoundError("Game not found");
    }

    await client.query("DELETE FROM game_developer WHERE game_id = $1", [id]);
    await client.query("DELETE FROM game_genre WHERE game_id = $1", [id]);
    await helpers.linkGame(client, id, devNames, genreNames);
  });
}

async function getGame(id) {
  const { rows } = await pool.query(
    `SELECT
       game.id,
       game.name,
       ARRAY(
         SELECT developer.name
         FROM game_developer
         JOIN developer ON developer.id = game_developer.developer_id
         WHERE game_developer.game_id = game.id
         ORDER BY developer.name
       ) AS developers,
       ARRAY(
         SELECT genre.name
         FROM game_genre
         JOIN genre ON genre.id = game_genre.genre_id
         WHERE game_genre.game_id = game.id
         ORDER BY genre.name
       ) AS genres
     FROM game
     WHERE game.id = $1`,
    [id],
  );
  return rows[0];
}

async function deleteGame(id) {
  const { rowCount } = await pool.query(`DELETE FROM game WHERE id = $1`, [id]);

  if (rowCount === 0) {
    throw new NotFoundError("Game not found");
  }
  //with ON DELETE CASCADE declaration the linked table row gets deleted automatically
}

async function deleteDev(id) {
  try {
    const { rowCount } = await pool.query(
      "DELETE FROM developer WHERE id = $1",
      [id],
    );

    if (rowCount === 0) {
      throw new NotFoundError("Developer not found");
    }
  } catch (error) {
    if (error.code === "23503" || error.code === "23001") {
      throw new ConflictError("This developer still has games");
    }
    throw error;
  }
}

async function deleteGenre(id) {
  try {
    const { rowCount } = await pool.query("DELETE FROM genre WHERE id = $1", [
      id,
    ]);

    if (rowCount === 0) {
      throw new NotFoundError("Genre not found");
    }
  } catch (error) {
    if (error.code === "23503" || error.code === "23001") {
      throw new ConflictError("This genre still has games");
    }
    throw error;
  }
}

module.exports = {
  getDevs,
  getGenres,
  searchGames,
  addGame,
  updateGame,
  getGame,
  getAllGames,
  deleteGame,
  deleteDev,
  deleteGenre,
};
