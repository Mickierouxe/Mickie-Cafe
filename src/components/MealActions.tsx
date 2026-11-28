import { useState } from "react";
import { Link } from "react-router-dom";
import { useKitchen } from "../context/KitchenContext";
import { useWeeklyKitchen } from "../context/WeeklyKitchenContext";
import type { Recipe } from "../data/recipes";
import { mealRequirements, type Feedback, type PlannedMeal } from "../utils/weeklyKitchen";

export default function MealActions({ recipe, sides = [], plan, offerPlanning = true }: {
  recipe: Recipe;
  sides?: Recipe[];
  plan?: PlannedMeal;
  offerPlanning?: boolean;
}) {
  const { ingredients } = useKitchen();
  const { meals, history, addMeals, completeMeal, undoCompletion } = useWeeklyKitchen();
  const [open, setOpen] = useState(false);
  const [servings, setServings] = useState<number | "">(recipe.servings ?? 1);
  const [depleted, setDepleted] = useState<string[]>([]);
  const [restock, setRestock] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | "">("");
  const [note, setNote] = useState("");
  const [favorite, setFavorite] = useState(Boolean(recipe.favorite));
  const [completionId, setCompletionId] = useState<string>();
  const [added, setAdded] = useState(false);
  const assigned = plan ?? meals.find((meal) => !meal.completionId && meal.recipe.id === recipe.id);
  const recorded = plan?.completionId ?? completionId;
  const completed = recorded && history.some((entry) => entry.id === recorded);
  const required = mealRequirements(assigned ?? { id: "", recipe, sides, servings: Number(servings) || 1, category: recipe.category, addedAt: "" }, ingredients);
  const stock = [...new Map(required.filter((item) => item.ingredientId && item.available).map((item) => [item.ingredientId, item])).values()];

  function openCompletion() {
    setServings(assigned?.servings ?? recipe.servings ?? 1);
    setDepleted([]);
    setRestock(false);
    setFeedback("");
    setNote("");
    setFavorite(Boolean(recipe.favorite));
    setOpen(true);
  }

  return (
    <div className="cook-actions">
      <div className="weekly-actions">
        {offerPlanning && recipe.role !== "side" && recipe.ingredients.length > 0 && (
          <>
            <button className="cafe-secondary-button" type="button" onClick={() => { addMeals([{ recipe, sides }]); setAdded(true); }}>
              {added ? "Add another occurrence" : "Add to weekly menu"}
            </button>
            {added && <Link to="/weekly?view=menu">View weekly menu</Link>}
          </>
        )}
        {completed ? (
          <button className="cafe-secondary-button" type="button" onClick={() => undoCompletion(recorded)}>Undo meal completion</button>
        ) : (
          <button className="cafe-secondary-button" type="button" aria-expanded={open} onClick={() => open ? setOpen(false) : openCompletion()}>
            {open ? "Cancel cooking log" : "We actually made this shit"}
          </button>
        )}
      </div>
      {completed && <small role="status">Logged in meal history.</small>}
      {open && !completed && (
        <form className="weekly-form" onSubmit={(event) => {
          event.preventDefault();
          if (typeof servings !== "number" || !Number.isInteger(servings) || servings < 1) return;
          const id = completeMeal({ recipe, sides, planId: assigned?.id, servings, feedback: feedback || undefined, note, favorite, depletedIds: depleted, restock });
          if (id) { setCompletionId(id); setOpen(false); }
        }}>
          <label className="kitchen-field">
            Servings made
            <input type="number" min={1} max={100} required value={servings} onChange={(event) => setServings(event.target.value === "" ? "" : event.target.valueAsNumber)} />
          </label>
          {assigned && <small>This completes one planned occurrence.</small>}
          {required.length > 0 && (
            <fieldset className="weekly-fieldset">
              <legend>Ingredients used</legend>
              <p>Check only what you completely used up.</p>
              {stock.map((item) => {
                const id = item.ingredientId!;
                return (
                  <label key={id} className="quick-food-check">
                    <input type="checkbox" checked={depleted.includes(id)} onChange={(event) =>
                      setDepleted((previous) => event.target.checked ? [...previous, id] : previous.filter((value) => value !== id))
                    } />
                    {item.name}
                  </label>
                );
              })}
              {required.filter((item) => !item.available).map((item, index) => <small key={index}>{item.name} · already marked missing</small>)}
              {depleted.length > 0 && (
                <label className="quick-food-check">
                  <input type="checkbox" checked={restock} onChange={(event) => setRestock(event.target.checked)} />
                  Add the depleted ingredients to groceries
                </label>
              )}
            </fieldset>
          )}
          <label className="kitchen-field">
            How was it?
            <select value={feedback} onChange={(event) => setFeedback(event.target.value as Feedback | "")}>
              <option value="">Skip the review</option><option value="loved">Ate and left no crumbs</option>
              <option value="okay">It did the job</option><option value="pass">Banish this from the rotation</option>
            </select>
          </label>
          <label className="kitchen-field">Notes (optional)<textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} /></label>
          <label className="quick-food-check"><input type="checkbox" checked={favorite} onChange={(event) => setFavorite(event.target.checked)} />Favorite this meal</label>
          <button className="primary-button" type="submit">Log the meal</button>
        </form>
      )}
    </div>
  );
}
