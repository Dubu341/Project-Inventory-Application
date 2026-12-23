const db = require("../db/queries");

async function getGames(req, res) {
  const games = await db.getTable();
  res.render("index", {
    rows: games,
  });
}

async function findGame(req, res) {
  const { search } = req.query;
  console.log(search);

  const games = await db.findGame(search);
  res.render("search", {
    rows: games,
  });
}

module.exports = { getGames, findGame };
