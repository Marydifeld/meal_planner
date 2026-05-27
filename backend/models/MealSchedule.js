const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const MealSchedule = sequelize.define(
    "MealSchedule",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      weekly_menu_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      day: {
        type: DataTypes.STRING,
        allowNull: false
      },
      time: {
        type: DataTypes.STRING,
        allowNull: false
      },
      meal_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      }
    },
    {
      tableName: "meal_schedule",
      timestamps: false
    }
  );

  return MealSchedule;
};
