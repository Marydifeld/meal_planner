const express = require("express");
const scheduleRepository = require("../repositories/scheduleRepository");
const currentMenuRepository = require("../repositories/currentMenuRepository");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const currentMenuId = await currentMenuRepository.getCurrentMenuId();
    const schedule = await scheduleRepository.getWeeklySchedule(currentMenuId || 1);
    return res.status(200).json(schedule);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch schedule" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { weekly_menu_id, day, time, meal_id } = req.body;

    if (
      !Number.isInteger(Number(weekly_menu_id)) ||
      !day ||
      !time ||
      !Number.isInteger(Number(meal_id))
    ) {
      return res.status(400).json({ error: "invalid schedule data" });
    }

    const entry = await scheduleRepository.createScheduleEntry({
      weekly_menu_id: Number(weekly_menu_id),
      day,
      time,
      meal_id: Number(meal_id)
    });

    return res.status(201).json(entry);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create schedule entry" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "invalid id" });
    }

    const updates = {};
    if (req.body.weekly_menu_id !== undefined) updates.weekly_menu_id = Number(req.body.weekly_menu_id);
    if (req.body.day !== undefined) updates.day = req.body.day;
    if (req.body.time !== undefined) updates.time = req.body.time;
    if (req.body.meal_id !== undefined) updates.meal_id = Number(req.body.meal_id);

    const entry = await scheduleRepository.updateScheduleEntry(id, updates);
    if (!entry) {
      return res.status(400).json({ error: "schedule entry not found" });
    }

    return res.status(200).json(entry);
  } catch (error) {
    return res.status(500).json({ error: "Failed to update schedule entry" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "invalid id" });
    }

    const deletedCount = await scheduleRepository.deleteScheduleEntry(id);
    if (!deletedCount) {
      return res.status(400).json({ error: "schedule entry not found" });
    }

    return res.status(200).json({ message: "schedule entry deleted" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete schedule entry" });
  }
});

module.exports = router;
