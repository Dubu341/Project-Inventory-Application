const db = require("../db/queries");

const { validationResult } = require("express-validator");
const validateInput = require("../public/validateInput");

async function addPage(req, res) {
  const [devs, genres] = await Promise.all([db.getDevs(), db.getGenres()]);
  res.render("add", { developers: devs, genres: genres });
}

const addGame = [
  validateInput.validateInput,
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

module.exports = {
  addGame,
  addPage,
};
