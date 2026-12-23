const { Router } = require("express");
const indexRouter = Router();
const gamesControllers = require("../controllers/gamesControllers");

indexRouter.get("/", gamesControllers.getGames);
indexRouter.get("/search", gamesControllers.findGame);

module.exports = indexRouter;
