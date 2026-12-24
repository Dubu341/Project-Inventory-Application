const { Router } = require("express");
const indexRouter = Router();
const gamesControllers = require("../controllers/gamesControllers");
const addGameController = require("../controllers/addGame");
const updateGameController = require("../controllers/updateGame");

indexRouter.get("/", gamesControllers.getGames);

indexRouter.get("/search", gamesControllers.search);

indexRouter.post("/add", addGameController.addGame);

indexRouter.get("/add", addGameController.addPage);

indexRouter.get("/update", updateGameController.chooseGame);

indexRouter.post("/update/:id", updateGameController.updateGame);

module.exports = indexRouter;
