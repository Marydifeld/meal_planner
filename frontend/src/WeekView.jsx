import { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE;
const SCHEDULE_URL = `${API_BASE}/schedule`;
const MEAL_INGREDIENTS_URL = `${API_BASE}/meal-ingredients`;

function getMealNameFromEntry(entry) {
  if (entry.meal_name != null) return entry.meal_name;
  if (entry.Meal?.name != null) return entry.Meal.name;
  return "";
}

function getMealIdFromEntry(entry) {
  if (entry.meal_id != null) return entry.meal_id;
  if (entry.Meal?.id != null) return entry.Meal.id;
  return null;
}

export default function WeekView() {
  const [schedule, setSchedule] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoadingIngredients, setIsLoadingIngredients] = useState(false);
  const [ingredientError, setIngredientError] = useState("");

  const days = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
    "Domingo"
  ];

  const meals = ["Desayuno", "Comida", "Cena", "Snacks"];

  const palettes = [
    {
      cellcolor: "var(--color-accent-1)",
      cellborder: "var(--shadow-accent-1)",
    }, 
    {
      cellcolor: "var(--color-accent-2)",
      cellborder: "var(--shadow-accent-2)"
    },
    {
      cellcolor: "var(--color-accent-3)",
      cellborder: "var(--shadow-accent-3)"
    },
    {
      cellcolor: "var(--color-accent-4)",
      cellborder: "var(--shadow-accent-4)"
    },
  ]


  useEffect(() => {
    fetch(SCHEDULE_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Schedule request failed: ${res.status}`);
        return res.json();
      })
      .then(setSchedule)
      .catch((err) => {
        console.error(err);
      });
  }, []);

  function getMeal(day, time) {
    const entry = schedule.find((e) => e.day === day && e.time === time);
    return entry ? entry : null;
  }

  async function handleMealClick(entry) {
    const mealId = getMealIdFromEntry(entry);
    const mealName = getMealNameFromEntry(entry);

    if (!mealId) return;

    setSelectedMeal({ id: mealId, name: mealName });
    setSelectedIngredients([]);
    setIngredientError("");
    setIsModalOpen(true);
    setIsLoadingIngredients(true);

    try {
      const res = await fetch(`${MEAL_INGREDIENTS_URL}/${mealId}`);
      if (!res.ok) throw new Error(`Ingredients request failed: ${res.status}`);

      const ingredients = await res.json();
      setSelectedIngredients(ingredients);
    } catch (err) {
      console.error(err);
      setIngredientError("No se pudieron cargar los ingredientes.");
    } finally {
      setIsLoadingIngredients(false);
    }
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    setSelectedMeal(null);
    setSelectedIngredients([]);
    setIngredientError("");
    setIsLoadingIngredients(false);
  }

  return (
    <div className="week-view">
      <div className="planner-grid" role="grid" aria-label="Planificador semanal">
        <div className="planner-corner" aria-hidden="true" />

        {meals.map((meal) => (
          <div key={meal} className="planner-cell-meal planner-meal-label" role="columnheader">
            {meal}
          </div>
          
        ))}

        {days.map((day, index0) => (
          <div className="planner-row" key={day}>
            <div className="planner-cell-day" role="rowheader">
              <div className="planner-day-label">{day}</div>
              <div className="planner-day-lable-subtitle">15</div>
            </div>
            {meals.map((meal, index) => {
              const color = palettes[(index0 + index) % palettes.length];
              const entry = getMeal(day, meal);
              const mealName = entry ? getMealNameFromEntry(entry) : "";
              return (
                <div
                  key={`${day}-${meal}`}
                  className={`planner-cell ${mealName ? "cell--filled" : "cell--empty"}`}
                  role="gridcell"
                  aria-label={`${day} ${meal}${mealName ? `, ${mealName}` : ""}`}
                  style={{
                    "--cellcolor": color.cellcolor, 
                    "--cellborder": color.cellborder
                  }}
                >
                  {mealName ? (
                    <>
                      <span className="planner-meal-label">{mealName}</span>
                      <button
                        type="button"
                        className="more-button"
                        onClick={() => handleMealClick(entry)}
                        aria-label={`Mostrar ingredientes de ${mealName}`}
                      >
                        ...
                      </button>
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div> 

      {isModalOpen && selectedMeal ? (
        <div className="week-view-modal-overlay" onClick={handleCloseModal}>
          <div
            className="week-view-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="week-view-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="week-view-modal-header">
              <h2 className="week-view-modal-title" id="week-view-modal-title">
                {selectedMeal.name}
              </h2>
              <button
                type="button"
                className="week-view-modal-close"
                onClick={handleCloseModal}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <div className="week-view-modal-body">
              <h3 className="week-view-modal-subtitle">Ingredientes</h3>

              {isLoadingIngredients ? (
                <p className="week-view-modal-message">Cargando ingredientes...</p>
              ) : ingredientError ? (
                <p className="week-view-modal-message">{ingredientError}</p>
              ) : selectedIngredients.length === 0 ? (
                <p className="week-view-modal-message">No hay ingredientes registrados.</p>
              ) : (
                <ul className="week-view-modal-list">
                  {selectedIngredients.map((ingredient) => (
                    <li key={ingredient.id ?? ingredient.name} className="week-view-modal-item">
                      {ingredient.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
