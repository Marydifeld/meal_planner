const {
  sequelize,
  Ingredient,
  Meal,
  WeeklyMenu,
  MealSchedule,
  CurrentMenu
} = require("../models");

async function seed() {
  await sequelize.sync({ force: true });

  const ingredients = await Ingredient.bulkCreate([
    { name: "Pollo" },
    { name: "Arroz" },
    { name: "Tomate" },
    { name: "Lechuga" },
    { name: "Huevo" }
  ]);

  const meals = await Meal.bulkCreate([
    { name: "Ensalada de pollo" },
    { name: "Arroz con huevo" },
    { name: "Wrap de pollo" }
  ]);

  await meals[0].addIngredients([ingredients[0], ingredients[2], ingredients[3]]);
  await meals[1].addIngredients([ingredients[1], ingredients[4]]);
  await meals[2].addIngredients([ingredients[0], ingredients[2], ingredients[3]]);

  const weeklyMenu = await WeeklyMenu.create({
    name: "Menú Semana 1",
    description: "Menú base de ejemplo"
  });

  await MealSchedule.bulkCreate([
    { weekly_menu_id: weeklyMenu.id, day: "Lunes", time: "Desayuno", meal_id: meals[1].id },
    { weekly_menu_id: weeklyMenu.id, day: "Lunes", time: "Comida", meal_id: meals[0].id },
    { weekly_menu_id: weeklyMenu.id, day: "Martes", time: "Cena", meal_id: meals[2].id },
    { weekly_menu_id: weeklyMenu.id, day: "Miércoles", time: "Comida", meal_id: meals[1].id },
    { weekly_menu_id: weeklyMenu.id, day: "Jueves", time: "Cena", meal_id: meals[0].id }
  ]);

  await CurrentMenu.create({
    id: 1,
    weekly_menu_id: weeklyMenu.id
  });

  console.log("Seeding completed.");
  await sequelize.close();
}

seed().catch(async (err) => {
  console.error("Seeding failed:", err);
  await sequelize.close();
  process.exit(1);
});
