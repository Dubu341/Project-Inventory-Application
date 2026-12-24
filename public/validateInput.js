const { body} = require("express-validator");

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



module.exports = { validateInput };
