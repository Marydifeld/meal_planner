import { useEffect, useRef, useState } from "react";
import CreateMenuModal from "./CreateMenuModal.jsx";

const API_BASE = import.meta.env.VITE_API_BASE;
const MEALS_URL = `${API_BASE}/meals`;
const WEEKLY_MENU_URL = `${API_BASE}/weekly-menu`;
const SCHEDULE_URL = `${API_BASE}/schedule`;
const RECENT_MEALS_LIMIT = 16;
const RECIPE_RETURN_DELAY = 450;
const RECIPE_RETURN_ANIMATION_MS = 320;

const DAYS = [
  "Lunes",
  "Martes",
  "Mi\u00e9rcoles",
  "Jueves",
  "Viernes",
  "S\u00e1bado",
  "Domingo"
];

const MEAL_TYPES = ["Desayuno", "Comida", "Cena", "Snacks"];

const CELL_PALETTES = [
  {
    cellcolor: "var(--color-accent-1)",
    cellborder: "var(--shadow-accent-1)"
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
  }
];

let cachedMeals = null;
let pendingMealsRequest = null;

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function getVisibleMeals(meals, searchTerm) {
  const normalizedSearch = normalizeText(searchTerm.trim());

  if (normalizedSearch) {
    return meals.filter((meal) => normalizeText(meal.name).startsWith(normalizedSearch));
  }

  return [...meals]
    .sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0))
    .slice(0, RECENT_MEALS_LIMIT);
}

function createEmptyPlanner() {
  const planner = {};

  DAYS.forEach((day) => {
    MEAL_TYPES.forEach((mealType) => {
      planner[getCellKey(day, mealType)] = null;
    });
  });

  return planner;
}

function getCellKey(day, mealType) {
  return `${day}-${mealType}`;
}

async function loadMeals() {
  if (cachedMeals) return cachedMeals;
  if (pendingMealsRequest) return pendingMealsRequest;

  pendingMealsRequest = fetch(MEALS_URL)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`GET meals: ${res.status}`);
      }
      return res.json();
    })
    .then((data) => {
      cachedMeals = Array.isArray(data) ? data : [];
      return cachedMeals;
    })
    .finally(() => {
      pendingMealsRequest = null;
    });

  return pendingMealsRequest;
}

async function createWeeklyMenu({ name, description }) {
  const payload = { name };

  if (description) {
    payload.description = description;
  }

  const res = await fetch(WEEKLY_MENU_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    throw new Error(`POST weekly-menu: ${res.status}`);
  }

  return res.json();
}

async function createScheduleEntry(entry) {
  const res = await fetch(SCHEDULE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entry)
  });

  if (!res.ok) {
    throw new Error(`POST schedule: ${res.status}`);
  }

  return res.json();
}

export default function CreateMenuView({ isSaveModalOpen, setIsSaveModalOpen }) {
  const [meals, setMeals] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [planner, setPlanner] = useState(createEmptyPlanner);
  const [hiddenMealId, setHiddenMealId] = useState(null);
  const [returningMealId, setReturningMealId] = useState(null);
  const returnTimeoutRef = useRef(null);
  const clearReturnTimeoutRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchMeals() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await loadMeals();
        if (isMounted) {
          setMeals(data);
        }
      } catch (err) {
        console.error(err);
        if (isMounted) {
          setErrorMessage("No se pudieron cargar las recetas.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchMeals();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      clearRecipeAnimationTimers();
    };
  }, []);

  const visibleMeals = getVisibleMeals(meals, searchTerm);
  const displayedMeals = visibleMeals.filter((meal) => meal.id !== hiddenMealId);
  const hasSearch = searchTerm.trim().length > 0;

  function clearRecipeAnimationTimers() {
    if (returnTimeoutRef.current) {
      window.clearTimeout(returnTimeoutRef.current);
      returnTimeoutRef.current = null;
    }

    if (clearReturnTimeoutRef.current) {
      window.clearTimeout(clearReturnTimeoutRef.current);
      clearReturnTimeoutRef.current = null;
    }
  }

  function handleDragStart(event, meal) {
    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData(
      "application/json",
      JSON.stringify({ id: meal.id, name: meal.name })
    );
    event.dataTransfer.setData("text/plain", meal.name);
  }

  function handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  function handleDrop(event, day, mealType) {
    event.preventDefault();

    const droppedMeal = getMealFromDrop(event);
    if (!droppedMeal) return;

    setPlanner((prev) => ({
      ...prev,
      [getCellKey(day, mealType)]: droppedMeal
    }));

    animateRecipeReturn(droppedMeal.id);
  }

  function getMealFromDrop(event) {
    const mealJson = event.dataTransfer.getData("application/json");

    if (mealJson) {
      try {
        const meal = JSON.parse(mealJson);
        if (meal && meal.id != null && meal.name) {
          return { id: meal.id, name: meal.name };
        }
      } catch (err) {
        console.error(err);
      }
    }

    const mealName = event.dataTransfer.getData("text/plain");
    if (!mealName) return null;

    const meal = meals.find((item) => item.name === mealName);
    return meal ? { id: meal.id, name: meal.name } : null;
  }

  function animateRecipeReturn(mealId) {
    clearRecipeAnimationTimers();
    setHiddenMealId(mealId);
    setReturningMealId(null);

    returnTimeoutRef.current = window.setTimeout(() => {
      setHiddenMealId(null);
      setReturningMealId(mealId);

      clearReturnTimeoutRef.current = window.setTimeout(() => {
        setReturningMealId(null);
      }, RECIPE_RETURN_ANIMATION_MS);
    }, RECIPE_RETURN_DELAY);
  }

  function getScheduleEntries(weeklyMenuId) {
    const entries = [];

    DAYS.forEach((day) => {
      MEAL_TYPES.forEach((mealType) => {
        const plannedMeal = planner[getCellKey(day, mealType)];

        if (plannedMeal?.id == null) return;

        entries.push({
          weekly_menu_id: weeklyMenuId,
          day,
          time: mealType,
          meal_id: plannedMeal.id
        });
      });
    });

    return entries;
  }

  async function handleSaveMenu({ name, description }) {
    const createdMenu = await createWeeklyMenu({ name, description });
    const weeklyMenuId = Number(createdMenu?.id);

    if (!Number.isInteger(weeklyMenuId) || weeklyMenuId <= 0) {
      throw new Error("El servidor no devolvi\u00f3 un ID v\u00e1lido para el men\u00fa.");
    }

    const scheduleEntries = getScheduleEntries(weeklyMenuId);

    for (const entry of scheduleEntries) {
      await createScheduleEntry(entry);
    }

    setPlanner(createEmptyPlanner());
  }

  function getEmptyMessage() {
    if (isLoading) return "Cargando recetas...";
    if (errorMessage) return errorMessage;
    if (meals.length === 0) return "No hay recetas disponibles.";
    if (hasSearch && visibleMeals.length === 0) return "No hay recetas que coincidan.";
    return "";
  }

  const emptyMessage = getEmptyMessage();

  return (
    <div className="create-menu-view">
      <section className="create-menu-library" aria-labelledby="recipe-library-title">
        <div className="create-menu-library-header">
          <h2 className="create-menu-library-title" id="recipe-library-title">
            Biblioteca de recetas
          </h2>
        </div>

        <label className="create-menu-search-label" htmlFor="recipe-search">
          Buscar recetas
        </label>
        <input
          id="recipe-search"
          className="create-menu-search"
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar recetas..."
          autoComplete="off"
        />

        <div className="create-menu-recipe-list" aria-live="polite">
          {emptyMessage ? (
            <p className="create-menu-empty">{emptyMessage}</p>
          ) : (
            displayedMeals.map((meal, index) => (
              <article
                key={meal.id ?? `${meal.name}-${index}`}
                className={`create-menu-recipe-card create-menu-recipe-card--${
                  (index % 4) + 1
                } ${
                  meal.id === returningMealId ? "create-menu-recipe-card--returning" : ""
                }`}
                draggable
                data-meal-id={meal.id}
                onDragStart={(event) => handleDragStart(event, meal)}
                aria-label={`Receta ${meal.name}`}
              >
                <span className="create-menu-recipe-tape" aria-hidden="true" />
                <span className="create-menu-recipe-name">{meal.name}</span>
              </article>
            ))
          )}
        </div>
        <div id="create-menu-instructions">
          <span id="create-menu-instructions-label">
            Arrastra al planificador
          </span>
        </div>
      </section>
      <section className="create-menu-planner-wrap">
        <div className="planner-grid create-menu-planner-grid" role="grid" aria-label="Crear men\u00fa semanal">
          <div className="planner-corner" aria-hidden="true" />

          {MEAL_TYPES.map((mealType) => (
            <div key={mealType} className="planner-cell-meal planner-meal-label" role="columnheader">
              {mealType}
            </div>
          ))}

          {DAYS.map((day, dayIndex) => (
            <div className="planner-row" key={day}>
              <div className="planner-cell-day" role="rowheader">
                <div className="planner-day-label">{day}</div>
              </div>

              {MEAL_TYPES.map((mealType, mealIndex) => {
                const cellKey = getCellKey(day, mealType);
                const plannedMeal = planner[cellKey];
                const color = CELL_PALETTES[(dayIndex + mealIndex) % CELL_PALETTES.length];

                return (
                  <div
                    key={cellKey}
                    className={`planner-cell ${
                      plannedMeal ? "planner-cell--filled" : "planner-cell--drop-target"
                    }`}
                    role="gridcell"
                    aria-label={`${day} ${mealType}${
                      plannedMeal ? `, ${plannedMeal.name}` : ", añadir receta"
                    }`}
                    onDragOver={handleDragOver}
                    onDrop={(event) => handleDrop(event, day, mealType)}
                    style={{
                      "--cellcolor": color.cellcolor,
                      "--cellborder": color.cellborder
                    }}
                  >
                    {plannedMeal ? (
                      <span className="planner-meal-label">{plannedMeal.name}</span>
                    ) : (
                      <span className="planner-empty-label">+ Añadir receta</span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>
      {isSaveModalOpen ? (
        <CreateMenuModal
          onClose={() => setIsSaveModalOpen(false)}
          onConfirm={handleSaveMenu}
        />
      ) : null}
    </div>
  );
}
