const express = require("express");
const app = express();
const path = require("node:path");
const errors = require("./errors/notFoundPage");
const indexRouter = require("./routes/indexRouter");
const assetsPath = path.join(__dirname, "public");

app.use(express.static(assetsPath));
app.use(express.static(path.join(__dirname, "public")));
app.use(
  "/tom-select",
  express.static(path.join(__dirname, "node_modules/tom-select/dist")),
);
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

app.use("/", indexRouter);

app.use((req, res, next) => {
  next(new errors("Page not found"));
});

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  const message = status === 500 ? "Something went wrong" : err.message;
  res.status(status).render("error", { message: message });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Express app listening on port ${PORT}!`);
});
