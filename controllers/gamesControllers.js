const db = require("../db/queries");

const { body, validationResult, param } = require("express-validator");
const CustomNotFoundError = require("../errors/notFoundPage");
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
function isValidId(id) {
  return /^[1-9]\d{0,8}$/.test(id);
}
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
async function addPage(req, res) {
  const [devs, genres] = await Promise.all([db.getDevs(), db.getGenres()]);
  res.render("add", { developers: devs, genres: genres });
}

const addGame = [
  validateInput,
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        const [devs, genres] = await Promise.all([
          db.getDevs(),
          db.getGenres(),
        ]);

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

async function renderUpdate(res, game, errors) {
  const [games, developers, genres] = await Promise.all([
    db.getAllGames(),
    db.getDevs(),
    db.getGenres(),
  ]);
  res.render("update", { games, developers, genres, game, errors });
}

async function chooseGame(req, res) {
  const { id } = req.query;
  let game;

  if (id !== undefined) {
    game = isValidId(id) ? await db.getGame(id) : undefined;
    if (!game) throw new CustomNotFoundError("Game not found");
  }

  await renderUpdate(res, game);
}

const updateGame = [
  param("id").isInt({ min: 1, max: 10000 }).withMessage("Invalid game."),
  validateInput,
  async (req, res) => {
    const { id } = req.params;
    const { name, developers, genres } = req.body;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      res.status(400);
      const game = { id, name, developers, genres };
      return renderUpdate(res, game, errors.array());
    }

    await db.updateGame(name, id, developers, genres);
    res.redirect("/");
  },
];
module.exports = {
  getGames,
  search,
  addGame,
  addPage,
  chooseGame,
  updateGame,
};
