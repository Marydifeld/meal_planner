const express = require("express");
const mealRepository = require("../repositories/mealRepository");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const meals = await mealRepository.getAllMeals();
    return res.status(200).json(meals);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch meals" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, instruction } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "name is required" });
    }

    const meal = await mealRepository.createMeal(
      name.trim(),
      Object.prototype.hasOwnProperty.call(req.body, "instruction") ? instruction : undefined
    );
    return res.status(201).json(meal);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create meal" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name } = req.body;

    if (!Number.isInteger(id) || id <= 0 || !name || !name.trim()) {
      return res.status(400).json({ error: "invalid id or name" });
    }

    const updates = { name: name.trim() };
    if (Object.prototype.hasOwnProperty.call(req.body, "instruction")) {
      updates.instruction = req.body.instruction;
    }

    const meal = await mealRepository.updateMeal(id, updates);
    if (!meal) {
      return res.status(400).json({ error: "meal not found" });
    }

    return res.status(200).json(meal);
  } catch (error) {
    return res.status(500).json({ error: "Failed to update meal" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "invalid id" });
    }

    const deletedCount = await mealRepository.deleteMeal(id);
    if (!deletedCount) {
      return res.status(400).json({ error: "meal not found" });
    }

    return res.status(200).json({ message: "meal deleted" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete meal" });
  }
});

module.exports = router;
