const db = require("../db/queries");

const { validationResult, param } = require("express-validator");

const validateInput = require("../public/validateInput");

const CustomNotFoundError = require("../errors/notFoundPage");

function isValidId(id) {
  return /^[1-9]\d{0,8}$/.test(id);
}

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
  validateInput.validateInput,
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
  chooseGame,
  updateGame,
};
