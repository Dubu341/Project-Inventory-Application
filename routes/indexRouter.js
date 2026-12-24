const { Router } = require("express");
const indexRouter = Router();
const gamesControllers = require("../controllers/gamesControllers");

indexRouter.get("/", gamesControllers.getGames);
indexRouter.get("/search", gamesControllers.search);
indexRouter.post("/add", gamesControllers.addGame);
indexRouter.get("/add", gamesControllers.addPage);

indexRouter.get("/update", gamesControllers.chooseGame);

indexRouter.post("/update/:id", gamesControllers.updateGame);

module.exports = indexRouter;
