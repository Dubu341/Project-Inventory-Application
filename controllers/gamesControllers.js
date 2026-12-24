const db = require("../db/queries");

const { body, validationResult } = require("express-validator");

const validateInput = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ max: 255 })
    .withMessage("Name must be 255 characters or fewer."),

  body("developers")
    .toArray()
    .isArray({ min: 1, max: 10 })
    .withMessage("Choose between 1 and 10 developers."),
  body("developers.*")
    .trim()
    .notEmpty()
    .withMessage("Developer names can't be blank.")
    .isLength({ max: 255 })
    .withMessage("Developer names must be 255 characters or fewer."),

  body("genres")
    .toArray()
    .isArray({ min: 1, max: 10 })
    .withMessage("Choose between 1 and 10 genres."),
  body("genres.*")
    .trim()
    .notEmpty()
    .withMessage("Genre names can't be blank.")
    .isLength({ max: 255 })
    .withMessage("Genre names must be 255 characters or fewer.")
    .matches(/^[\p{L}\p{N} '&\/-]+$/u)
    .withMessage("Genre names contain characters that aren't allowed."),
];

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

const addGame = [
  validateInput,
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        const devs = await db.getDevs();
        const genres = await db.getGenres();
        return res.status(400).render("add", {
          values: req.body,
          errors: errors.array(),
          developers: devs,
          genres: genres,
        });
      }

      const { name, developers, genres } = req.body;

      await db.addGame(name, developers, genres);
      res.redirect("/");
    } catch (error) {
      next(error);
    }
  },
];

module.exports = { getGames, search, addGame, addPage };
