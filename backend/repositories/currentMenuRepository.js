const { CurrentMenu, WeeklyMenu, MealSchedule, Meal, Ingredient } = require("../models");

async function getCurrentMenu() {
  return CurrentMenu.findByPk(1, {
    include: [
      {
        model: WeeklyMenu,
        attributes: ["id", "name", "description"]
      }
    ]
  });
}

async function getCurrentMenuId() {
  const currentMenu = await CurrentMenu.findByPk(1);
  return currentMenu ? currentMenu.weekly_menu_id : null;
}

async function setCurrentMenu(weeklyMenuId) {
  const menu = await WeeklyMenu.findByPk(weeklyMenuId);
  if (!menu) return null;

  const currentMenu = await CurrentMenu.findByPk(1);
  if (currentMenu) {
    await currentMenu.update({ weekly_menu_id: weeklyMenuId });
    return currentMenu;
  }

  return CurrentMenu.create({
    id: 1,
    weekly_menu_id: weeklyMenuId
  });
}

async function getCurrentMenuShoppingList() {
  const currentMenuId = await getCurrentMenuId();
  const menuId = currentMenuId || 1;

  const scheduleEntries = await MealSchedule.findAll({
    where: { weekly_menu_id: menuId },
    include: [
      {
        model: Meal,
        attributes: ["id", "name"],
        include: [
          {
            model: Ingredient,
            attributes: ["id", "name"],
            through: { attributes: [] }
          }
        ]
      }
    ]
  });

  const ingredientsById = new Map();

  scheduleEntries.forEach((entry) => {
    const ingredients = entry.Meal?.Ingredients ?? [];

    ingredients.forEach((ingredient) => {
      if (!ingredientsById.has(ingredient.id)) {
        ingredientsById.set(ingredient.id, {
          id: ingredient.id,
          name: ingredient.name
        });
      }
    });
  });

  return Array.from(ingredientsById.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

module.exports = {
  getCurrentMenu,
  getCurrentMenuId,
  setCurrentMenu,
  getCurrentMenuShoppingList
};
