const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const CurrentMenu = sequelize.define(
    "CurrentMenu",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        validate: {
          isOne(value) {
            if (value !== 1) {
              throw new Error("CurrentMenu id must always be 1");
            }
          }
        }
      },
      weekly_menu_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      }
    },
    {
      tableName: "current_menu",
      timestamps: false
    }
  );

  return CurrentMenu;
};
