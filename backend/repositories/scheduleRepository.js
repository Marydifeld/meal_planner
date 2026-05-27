const { MealSchedule, Meal } = require("../models");

async function getWeeklySchedule(menuId) {
  return MealSchedule.findAll({
    where: { weekly_menu_id: menuId },
    attributes: ["id", "day", "time", "weekly_menu_id", "meal_id"],
    include: [
      {
        model: Meal,
        attributes: ["name", "instruction"]
      }
    ],
    order: [
      ["day", "ASC"],
      ["time", "ASC"]
    ]
  });
}

async function createScheduleEntry(data) {
  return MealSchedule.create({
    weekly_menu_id: data.weekly_menu_id,
    day: data.day,
    time: data.time,
    meal_id: data.meal_id
  });
}

async function updateScheduleEntry(id, data) {
  const entry = await MealSchedule.findByPk(id);
  if (!entry) return null;

  await entry.update(data);
  return entry;
}

async function deleteScheduleEntry(id) {
  return MealSchedule.destroy({ where: { id } });
}

module.exports = {
  getWeeklySchedule,
  createScheduleEntry,
  updateScheduleEntry,
  deleteScheduleEntry
};
