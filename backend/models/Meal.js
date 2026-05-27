const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Meal = sequelize.define(
    "Meal",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },

      instruction: {
        type: DataTypes.TEXT,
        allowNull: true
      }
    },
    {
      tableName: "meals",
      timestamps: false
    }
  );

  return Meal;
};
