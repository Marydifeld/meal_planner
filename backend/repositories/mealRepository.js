const { Meal } = require("../models");

async function getAllMeals() {
  return Meal.findAll();
}

async function getMealById(id) {
  return Meal.findByPk(id);
}

async function createMeal(name, instruction) {
  const row = { name };
  if (instruction !== undefined) {
    row.instruction = instruction;
  }
  return Meal.create(row);
}

async function updateMeal(id, updates) {
  const meal = await Meal.findByPk(id);
  if (!meal) return null;

  const payload = {};
  if (updates.name !== undefined) {
    payload.name = updates.name;
  }
  if (updates.instruction !== undefined) {
    payload.instruction = updates.instruction;
  }

  await meal.update(payload);
  return meal;
}

async function deleteMeal(id) {
  return Meal.destroy({ where: { id } });
}

module.exports = {
  getAllMeals,
  getMealById,
  createMeal,
  updateMeal,
  deleteMeal
};
