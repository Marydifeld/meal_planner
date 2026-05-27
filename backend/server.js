require("dotenv").config();
require("./db");
const express = require("express");
const cors = require("cors");
const { sequelize } = require("./models");
const mealsRouter = require("./routes/meals");
const ingredientsRouter = require("./routes/ingredients");
const scheduleRouter = require("./routes/schedule");
const mealIngredientsRouter = require("./routes/mealIngredients");
const weeklyMenuRouter = require("./routes/weeklyMenu");
const currentMenuRouter = require("./routes/currentMenu");

const app = express();
const rawPort = process.env.PORT || "4000";
const PORT = Number(String(rawPort).replace(/[^0-9]/g, "")) || 4000;

app.use(cors());
app.use(express.json());

app.use("/meals", mealsRouter);
app.use("/ingredients", ingredientsRouter);
app.use("/schedule", scheduleRouter);
app.use("/meal-ingredients", mealIngredientsRouter);
app.use("/weekly-menu", weeklyMenuRouter);
app.use("/current-menu", currentMenuRouter);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

async function startServer() {
  try {
    await sequelize.authenticate();
    app.listen(PORT, () => {
      console.log(`Backend listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
