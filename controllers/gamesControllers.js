const db = require("../db/queries");

async function getGames(req, res) {
  const games = await db.getTable();
  const devs = await db.getDevs();
  const genres = await db.getGenres();
  console.log(devs);
  res.render("index", {
    rows: games,
    developers: devs,
    genres: genres,
  });
}

async function search(req, res) {
  const games = await db.searchGames(req.query);
  console.log(games);
  res.render("search", {
    rows: games,
  });
}

module.exports = { getGames, search };
