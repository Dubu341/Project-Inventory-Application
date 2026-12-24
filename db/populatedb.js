const { Client } = require("pg");

const SQL = `
CREATE TABLE IF NOT EXISTS game (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS developer (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(255) NOT NULL
);

CREATE UNIQUE INDEX developer_name_lower ON developer (LOWER(name));

CREATE TABLE IF NOT EXISTS genre (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(255) NOT NULL
);

CREATE UNIQUE INDEX genre_name_lower ON genre (LOWER(name));


CREATE TABLE IF NOT EXISTS game_developer (
  game_id INTEGER REFERENCES game(id) ON DELETE CASCADE,
  developer_id INTEGER REFERENCES developer(id) ON DELETE RESTRICT,
  PRIMARY KEY (game_id, developer_id)
);

CREATE TABLE IF NOT EXISTS game_genre (
  game_id INTEGER REFERENCES game(id) ON DELETE CASCADE,
  genre_id INTEGER REFERENCES genre(id) ON DELETE RESTRICT,
  PRIMARY KEY (game_id, genre_id)
);

INSERT INTO game (name) VALUES
  ('Hades'),
  ('Celeste'),
  ('Metroid Dread'),
  ('Super Smash Bros. Ultimate');

INSERT INTO developer (name) VALUES
  ('Supergiant Games'),
  ('Maddy Makes Games'),
  ('MercurySteam'),
  ('Nintendo'),
  ('Bandai Namco Studios'),
  ('Sora Ltd.');

INSERT INTO genre (name) VALUES
  ('Action'),
  ('Roguelike'),
  ('Platformer'),
  ('Adventure'),
  ('Fighting');

INSERT INTO game_developer (game_id, developer_id) VALUES
  (1, 1),
  (2, 2),
  (3, 3), (3, 4),
  (4, 5), (4, 6);

INSERT INTO game_genre (game_id, genre_id) VALUES
  (1, 1), (1, 2),
  (2, 3),
  (3, 1), (3, 4),
  (4, 1), (4, 5);
`;
//with RESTRICT can't delete a developer or genre while any game is still linked to it
async function main() {
  console.log("seeding...");
  const client = new Client({
    connectionString: process.argv[2],
  });

  try {
    await client.connect();
    await client.query(SQL);
    console.log("done");
  } catch (error) {
    console.error("seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

main();
