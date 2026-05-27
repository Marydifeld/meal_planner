const { Ingredient } = require("../models");

async function getAllIngredients() {
  return Ingredient.findAll();
}

async function createIngredient(name) {
  return Ingredient.create({ name });
}

module.exports = {
  getAllIngredients,
  createIngredient
};
