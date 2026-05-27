const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbPath = path.join(__dirname, "database.sqlite");
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS ingredients (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    instruction TEXT
);

CREATE TABLE IF NOT EXISTS meal_ingredients (
    meal_id INTEGER,
    ingredient_id INTEGER,
    PRIMARY KEY (meal_id, ingredient_id),
    FOREIGN KEY (meal_id) REFERENCES meals(id),
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id)
);

CREATE TABLE IF NOT EXISTS weekly_menus (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS meal_schedule (
    id INTEGER PRIMARY KEY,
    weekly_menu_id INTEGER,
    day TEXT,
    time TEXT,
    meal_id INTEGER,
    FOREIGN KEY (weekly_menu_id) REFERENCES weekly_menus(id),
    FOREIGN KEY (meal_id) REFERENCES meals(id)
);

CREATE TABLE IF NOT EXISTS current_menu (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    weekly_menu_id INTEGER NOT NULL
);
`
  );

  db.run("ALTER TABLE meals ADD COLUMN instruction TEXT", (err) => {
    if (err && !/duplicate column/i.test(err.message)) {
      console.error(err);
    }
  });
});

module.exports = db;
