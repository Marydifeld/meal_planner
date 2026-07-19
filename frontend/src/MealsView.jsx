import { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE;

export default function MealsView() {
  const [mealName, setMealName] = useState("");
  const [instructions, setInstructions] = useState("");
  const [ingredientInput, setIngredientInput] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [meals, setMeals] = useState([]);
  

  useEffect(() => {
    (async () => {
      try {
        const [ingredientsRes, mealsRes] = await Promise.all([
          fetch(`${API_BASE}/ingredients`),
          fetch(`${API_BASE}/meals`)
        ]);

        if (!ingredientsRes.ok) {
          throw new Error(`GET ingredients: ${ingredientsRes.status}`);
        }
        if (!mealsRes.ok) {
          throw new Error(`GET meals: ${mealsRes.status}`);
        }

        const ingredientsData = await ingredientsRes.json();
        const mealsData = await mealsRes.json();

        setIngredients(ingredientsData);
        setMeals(mealsData);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  async function handleAddIngredient() {
    const value = ingredientInput.trim();
    if (!value) return;

    try {
      let ingredient = ingredients.find(
        (i) => i.name.toLowerCase() === value.toLowerCase()
      );

      if (!ingredient) {
        const res = await fetch(`${API_BASE}/ingredients`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: value })
        });
        if (!res.ok) throw new Error(`POST ingredient: ${res.status}`);
        ingredient = await res.json();
        setIngredients((prev) => [...prev, ingredient]);
      }

      setSelectedIngredients((prev) => {
        if (prev.some((p) => p.id === ingredient.id)) return prev;
        return [...prev, { id: ingredient.id, name: ingredient.name }];
      });
      setIngredientInput("");
    } catch (err) {
      console.error(err);
    }
  }

  async function handleCreateMeal() {
    const name = mealName.trim();
    if (!name) return;

    try {
      const res = await fetch(`${API_BASE}/meals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      if (!res.ok) throw new Error(`POST meal: ${res.status}`);
      const meal = await res.json();
      const mealId = meal.id;

      for (const ing of selectedIngredients) {
        const linkRes = await fetch(`${API_BASE}/meal-ingredients`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            meal_id: mealId,
            ingredient_id: ing.id
          })
        });
        if (!linkRes.ok) {
          console.error(`POST meal-ingredients: ${linkRes.status}`);
        }
      }

      setMeals((prev) => [...prev, meal]);
      setMealName("");
      setInstructions("");
      setIngredientInput("");
      setSelectedIngredients([]);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="meals-view">
      <div className="meals-view-inner">
        <div className="meals-view-col meals-view-col--form">
          <label className="meals-view-label" htmlFor="meal-name">
            Nombre del platillo
          </label>
          <input
            id="meal-name"
            type="text"
            className="meals-view-input"
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            placeholder="Ej. Pasta cremosa"
            autoComplete="off"
          />

          <label className="meals-view-label meals-view-label--1" htmlFor="meal-ingredient-input">
            Ingredientes
          </label>
          <div className="meals-view-ingredient-row">
            <input
              id="meal-ingredient-input"
              type="text"
              className="meals-view-input meals-view-input--grow"
              list="ingredients-list"
              value={ingredientInput}
              onChange={(e) => setIngredientInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddIngredient();
                }
              }}
              placeholder="Escribe o elige un ingrediente"
            />
            <datalist id="ingredients-list">
              {ingredients.map((ing) => (
                <option key={ing.id} value={ing.name} />
              ))}
            </datalist>

            <button
              type="button"
              className="meals-view-btn-add"
              onClick={handleAddIngredient}
            >
              Agregar
            </button>
          </div>

          <ul className="meals-view-ingredient-list" aria-label="Ingredientes seleccionados">
            {selectedIngredients.length === 0 ? (
              <li className="meals-view-ingredient-empty">Aún no hay ingredientes.</li>
            ) : (
              selectedIngredients.map((item) => (
                <li key={item.id} className="meals-view-ingredient-item">
                  {item.name}
                </li>
              ))
            )}
          </ul>
          <button type="button" className="meals-view-submit" onClick={handleCreateMeal}>
            Crear platillo
          </button>
        </div>
        <div className="meals-view-col meals-view-col--instructions">
          <label className="meals-view-label meals-view-label--2" htmlFor="meal-instructions">
            Instrucciones
          </label>
          <textarea
            id="meal-instructions"
            className="meals-view-textarea"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Escribe aquí la preparación del platillo..."
            rows={14}
          />
        </div>
      </div>


      <section className="meals-view-recipes" aria-labelledby="recetas-title">
        <h2 className="meals-view-recipes-title" id="recetas-title">
          Recetas
        </h2>

        {meals.length === 0 ? (
          <p className="meals-view-recipes-empty">Aún no hay recetas.</p>
        ) : (
          <ul className="meals-view-recipes-list">
            {meals.map((meal) => (
              <li key={meal.id ?? meal.name} className="meals-view-recipes-item">
                <span className="meals-view-recipes-bullet" aria-hidden="true" />
                <span className="meals-view-recipes-name">{meal.name}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
