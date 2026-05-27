const { WeeklyMenu } = require("../models");

async function getAllMenus() {
  return WeeklyMenu.findAll();
}

async function getMenuById(id) {
  return WeeklyMenu.findByPk(id);
}

async function createMenu(name, description) {
  const row = { name };
  if (description !== undefined) {
    row.description = description;
  }
  return WeeklyMenu.create(row);
}

async function updateMenu(id, updates) {
  const menu = await WeeklyMenu.findByPk(id);
  if (!menu) return null;

  const payload = {};
  if (updates.name !== undefined) {
    payload.name = updates.name;
  }
  if (updates.description !== undefined) {
    payload.description = updates.description;
  }

  await menu.update(payload);
  return menu;
}

async function deleteMenu(id) {
  return WeeklyMenu.destroy({ where: { id } });
}

module.exports = {
  getAllMenus,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu
};
