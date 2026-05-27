const express = require("express");
const mealIngredientRepository = require("../repositories/mealIngredientRepository");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { meal_id, ingredient_id } = req.body;

    if (
      !Number.isInteger(Number(meal_id)) ||
      !Number.isInteger(Number(ingredient_id))
    ) {
      return res.status(400).json({ error: "meal_id and ingredient_id are required" });
    }

    const row = await mealIngredientRepository.createMealIngredient(
      Number(meal_id),
      Number(ingredient_id)
    );
    return res.status(201).json(row);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create meal ingredient link" });
  }
});

router.get("/:mealId", async (req, res) => {
  try {
    const mealId = Number(req.params.mealId);
    if (!Number.isInteger(mealId) || mealId <= 0) {
      return res.status(400).json({ error: "invalid mealId" });
    }

    const ingredients = await mealIngredientRepository.getIngredientsByMeal(mealId);
    if (ingredients === null) {
      return res.status(400).json({ error: "meal not found" });
    }

    return res.status(200).json(ingredients);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch ingredients for meal" });
  }
});

router.delete("/", async (req, res) => {
  try {
    const { meal_id, ingredient_id } = req.body;

    if (
      !Number.isInteger(Number(meal_id)) ||
      !Number.isInteger(Number(ingredient_id))
    ) {
      return res.status(400).json({ error: "meal_id and ingredient_id are required" });
    }

    const deleted = await mealIngredientRepository.deleteMealIngredient(
      Number(meal_id),
      Number(ingredient_id)
    );

    if (!deleted) {
      return res.status(400).json({ error: "relationship not found" });
    }

    return res.status(200).json({ message: "relationship removed" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete meal ingredient link" });
  }
});

module.exports = router;
