const path = require("path");
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "..", "database.sqlite"),
  logging: false
});

const Ingredient = require("./Ingredient")(sequelize);
const Meal = require("./Meal")(sequelize);
const MealIngredient = require("./MealIngredient")(sequelize);
const WeeklyMenu = require("./WeeklyMenu")(sequelize);
const MealSchedule = require("./MealSchedule")(sequelize);
const CurrentMenu = require("./CurrentMenu")(sequelize);

Meal.belongsToMany(Ingredient, {
  through: MealIngredient,
  foreignKey: "meal_id",
  otherKey: "ingredient_id"
});

Ingredient.belongsToMany(Meal, {
  through: MealIngredient,
  foreignKey: "ingredient_id",
  otherKey: "meal_id"
});

WeeklyMenu.hasMany(MealSchedule, {
  foreignKey: "weekly_menu_id"
});

MealSchedule.belongsTo(WeeklyMenu, {
  foreignKey: "weekly_menu_id"
});

MealSchedule.belongsTo(Meal, {
  foreignKey: "meal_id"
});

CurrentMenu.belongsTo(WeeklyMenu, {
  foreignKey: "weekly_menu_id"
});

module.exports = {
  sequelize,
  Ingredient,
  Meal,
  MealIngredient,
  WeeklyMenu,
  MealSchedule,
  CurrentMenu
};
