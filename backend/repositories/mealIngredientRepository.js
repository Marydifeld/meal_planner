const { MealIngredient, Meal, Ingredient } = require("../models");

async function createMealIngredient(meal_id, ingredient_id) {
  return MealIngredient.create({ meal_id, ingredient_id });
}

async function getIngredientsByMeal(meal_id) {
  const meal = await Meal.findByPk(meal_id, {
    include: [
      {
        model: Ingredient,
        attributes: ["id", "name"],
        through: { attributes: [] }
      }
    ]
  });

  if (!meal) {
    return null;
  }

  return meal.Ingredients ?? [];
}

async function deleteMealIngredient(meal_id, ingredient_id) {
  return MealIngredient.destroy({
    where: { meal_id, ingredient_id }
  });
}

module.exports = {
  createMealIngredient,
  getIngredientsByMeal,
  deleteMealIngredient
};
