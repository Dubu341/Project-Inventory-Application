const db = require("../db/queries");

async function getGames(req, res) {
  const games = await db.searchGames(req.query);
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
async function addPage(req, res) {
  const devs = await db.getDevs();
  const genres = await db.getGenres();
  res.render("add", { developers: devs, genres: genres });
}

async function addGame(req, res) {
  const { name, developers, genres } = req.body;
  await db.addGame(name, [].concat(developers || []), [].concat(genres || []));
  res.redirect("/");
}

module.exports = { getGames, search, addGame, addPage };
