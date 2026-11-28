import { useState } from "react";
import { useKitchen } from "../context/KitchenContext";
import { useRecipes } from "../context/RecipeContext";
import { useWeeklyKitchen } from "../context/WeeklyKitchenContext";
import { mealStats, recommendMeals } from "../utils/weeklyKitchen";

const PAGE_SIZE = 5;

export default function WeeklyRecommendations() {
  const { ingredients } = useKitchen();
  const { recipes } = useRecipes();
  const { history, meals, addMeals, confirmGroceries } = useWeeklyKitchen();
  const [variety, setVariety] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [today] = useState(Date.now);
  const suggestions = recommendMeals(recipes, history, meals, ingredients, today, variety);
  const unseen = suggestions.filter(({ recipe }) => !seen.includes(recipe.id));
  const visible = (unseen.length ? unseen : suggestions).slice(0, PAGE_SIZE);
  const stats = mealStats(history);
  const usuals = suggestions.filter(({ recipe }) => (stats.get(recipe.id)?.count ?? 0) > 1)
    .sort((a, b) => (stats.get(b.recipe.id)?.count ?? 0) - (stats.get(a.recipe.id)?.count ?? 0)).slice(0, 5);
  const favorites = suggestions.filter(({ recipe }) => recipe.favorite ?? stats.get(recipe.id)?.favorite).slice(0, 5);
  const activeIds = meals.filter((meal) => !meal.completionId).map(({ id }) => id);

  return (
    <section className="cafe-card weekly-panel">
      <h3>Apparently We Have a Type</h3>
      {(usuals.length > 0 || favorites.length > 0) && (
        <details className="weekly-details">
          <summary>Review favorites and frequently made meals</summary>
          {usuals.length > 0 && <p><strong>The regulars</strong> {usuals.map(({ recipe }) => recipe.name + " (" + stats.get(recipe.id)?.count + ")").join(", ")}</p>}
          {favorites.length > 0 && <p><strong>Favorites</strong> {favorites.map(({ recipe }) => recipe.name).join(", ")}</p>}
        </details>
      )}
      <label className="quick-food-check">
        <input type="checkbox" checked={variety} onChange={(event) => { setVariety(event.target.checked); setSeen([]); }} />
        More variety, less déjà stew
      </label>
      <ul className="weekly-list">
        {visible.map(({ recipe, reasons }) => (
          <li className="weekly-choice" key={recipe.id}>
            <div><strong>{recipe.name}</strong><small>{reasons.length ? reasons.join(" · ") : recipe.category + " · " + recipe.section}</small></div>
            <button className="cafe-secondary-button" type="button" onClick={() => {
              addMeals([{ recipe }]);
              setStatus(recipe.name + " added to the weekly menu.");
            }}>Add to weekly menu</button>
          </li>
        ))}
      </ul>
      {!suggestions.length && <p>Save a few recipes or log a meal to get recommendations.</p>}
      <div className="weekly-actions">
        {suggestions.length > PAGE_SIZE && (
          <button type="button" className="cafe-secondary-button" onClick={() => setSeen((previous) => {
            const current = visible.map(({ recipe }) => recipe.id);
            return unseen.length > PAGE_SIZE ? [...previous, ...current] : current;
          })}>Show different picks</button>
        )}
        {activeIds.length > 0 && (
          <button type="button" className="cafe-secondary-button" onClick={() =>
            setStatus(confirmGroceries(activeIds) + " grocery items confirmed for your plan.")
          }>Confirm missing groceries</button>
        )}
      </div>
      {status && <p role="status">{status}</p>}
    </section>
  );
}
