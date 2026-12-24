const db = require("../db/queries");

async function getGames(req, res) {
  const [games, devs, genres] = await Promise.all([
    db.searchGames(req.query),
    db.getDevs(),
    db.getGenres(),
  ]);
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

module.exports = {
  getGames,
  search,
};
