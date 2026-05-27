const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Ingredient = sequelize.define(
    "Ingredient",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      }
    },
    {
      tableName: "ingredients",
      timestamps: false
    }
  );

  return Ingredient;
};
