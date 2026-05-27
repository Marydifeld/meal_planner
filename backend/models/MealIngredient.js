const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const MealIngredient = sequelize.define(
    "MealIngredient",
    {
      meal_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true
      },
      ingredient_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true
      }
    },
    {
      tableName: "meal_ingredients",
      timestamps: false
    }
  );

  return MealIngredient;
};
