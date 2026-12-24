const db = require("../db/queries");
const CustomNotFoundError = require("../errors/notFoundPage");
const CustomConflictError = require("../errors/ConflictError");

async function renderDeletePage(res, errors) {
  const [games, devs, genres] = await Promise.all([
    db.getAllGames(),
    db.getDevs(),
    db.getGenres(),
  ]);
  res.render("delete", { games, devs, genres, errors });
}

async function showDeletePage(req, res) {
  await renderDeletePage(res);
}

function handleDelete(deleteQuery) {
  return async (req, res) => {
    const { id } = req.body;

    if (!/^[1-9]\d{0,8}$/.test(id)) {
      throw new CustomNotFoundError("Item not found");
    }

    try {
      await deleteQuery(id);
      res.redirect("/delete");
    } catch (error) {
      if (!(error instanceof CustomConflictError)) throw error;

      res.status(409);
      await renderDeletePage(res, [{ msg: error.message }]);
    }
  };
}

module.exports = {
  showDeletePage,
  deleteGame: handleDelete(db.deleteGame),
  deleteDev: handleDelete(db.deleteDev),
  deleteGenre: handleDelete(db.deleteGenre),
};
