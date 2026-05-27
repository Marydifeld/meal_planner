const express = require("express");
const menuRepository = require("../repositories/menuRepository");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const menus = await menuRepository.getAllMenus();
    return res.status(200).json(menus);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch menus" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "invalid id" });
    }

    const menu = await menuRepository.getMenuById(id);
    if (!menu) {
      return res.status(400).json({ error: "menu not found" });
    }

    return res.status(200).json(menu);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch menu" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "name is required" });
    }

    const menu = await menuRepository.createMenu(
      name.trim(),
      Object.prototype.hasOwnProperty.call(req.body, "description") ? description : undefined
    );
    return res.status(201).json(menu);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create menu" });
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
    if (Object.prototype.hasOwnProperty.call(req.body, "description")) {
      updates.description = req.body.description;
    }

    const menu = await menuRepository.updateMenu(id, updates);
    if (!menu) {
      return res.status(400).json({ error: "menu not found" });
    }

    return res.status(200).json(menu);
  } catch (error) {
    return res.status(500).json({ error: "Failed to update menu" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "invalid id" });
    }

    const deletedCount = await menuRepository.deleteMenu(id);
    if (!deletedCount) {
      return res.status(400).json({ error: "menu not found" });
    }

    return res.status(200).json({ message: "menu deleted" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete menu" });
  }
});

module.exports = router;
