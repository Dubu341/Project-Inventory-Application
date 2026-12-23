const db = require("../db/queries");

async function getGames(req, res) {
  const games = await db.getTable();
  res.render("index", {
    rows: games,
  });
}
module.exports = { getGames };
