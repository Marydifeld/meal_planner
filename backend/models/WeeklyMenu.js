const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const WeeklyMenu = sequelize.define(
    "WeeklyMenu",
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
      description: {
        type: DataTypes.STRING,
        allowNull: true
      }
    },
    {
      tableName: "weekly_menus",
      timestamps: false
    }
  );

  return WeeklyMenu;
};
