const express = require("express");
const ingredientRepository = require("../repositories/ingredientRepository");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const ingredients = await ingredientRepository.getAllIngredients();
    return res.status(200).json(ingredients);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch ingredients" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "name is required" });
    }

    const ingredient = await ingredientRepository.createIngredient(name.trim());
    return res.status(201).json(ingredient);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create ingredient" });
  }
});

module.exports = router;
