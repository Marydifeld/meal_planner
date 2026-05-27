const express = require("express");
const currentMenuRepository = require("../repositories/currentMenuRepository");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const currentMenu = await currentMenuRepository.getCurrentMenu();
    return res.status(200).json(currentMenu);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch current menu" });
  }
});

router.get("/shopping-list", async (req, res) => {
  try {
    const ingredients = await currentMenuRepository.getCurrentMenuShoppingList();
    return res.status(200).json(ingredients);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch shopping list" });
  }
});

router.put("/", async (req, res) => {
  try {
    const weeklyMenuId = Number(req.body.weekly_menu_id);

    if (!Number.isInteger(weeklyMenuId) || weeklyMenuId <= 0) {
      return res.status(400).json({ error: "invalid weekly_menu_id" });
    }

    const currentMenu = await currentMenuRepository.setCurrentMenu(weeklyMenuId);
    if (!currentMenu) {
      return res.status(400).json({ error: "menu not found" });
    }

    return res.status(200).json(currentMenu);
  } catch (error) {
    return res.status(500).json({ error: "Failed to update current menu" });
  }
});

module.exports = router;
