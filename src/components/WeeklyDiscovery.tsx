import { useMemo, useState } from "react";
import MealPreferences from "./MealPreferences";
import { useKitchen } from "../context/KitchenContext";
import { useRecipes } from "../context/RecipeContext";
import { useWeeklyKitchen } from "../context/WeeklyKitchenContext";
import { defaultGeneratorOptions, getMealPool, type GeneratorOptions } from "../utils/mealGenerator";
import { getRecipeAvailability } from "../utils/recipeAvailability";
import { planCategories, recipeSnapshot, type PlanCategory, type PlannedMeal } from "../utils/weeklyKitchen";
import type { Recipe } from "../data/recipes";

interface Selection {
  recipe: Recipe;
  sides: Recipe[];
  servings: number | "";
  category: PlanCategory;
}

export default function WeeklyDiscovery({ replacing, onSaved }: { replacing?: PlannedMeal; onSaved?: () => void }) {
  const { ingredients } = useKitchen();
  const { recipes } = useRecipes();
  const { addMeals, replaceMeal } = useWeeklyKitchen();
  const [options, setOptions] = useState<GeneratorOptions>(() => ({ ...defaultGeneratorOptions(), category: "Any", onlyInStock: false }));
  const [kind, setKind] = useState<PlanCategory | "Any">(replacing?.category ?? "Any");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(12);
  const [selected, setSelected] = useState<Record<string, Selection>>({});
  const [status, setStatus] = useState("");
  const mealType = kind === "Snack" || kind === "Meal prep" ? "Any" : kind;
  const pool = useMemo(() => getMealPool(ingredients, { ...options, category: mealType }, recipes), [ingredients, options, mealType, recipes]);
  const matches = pool.candidates.filter(({ recipe, notices }) => {
    if (!recipe.ingredients.length || notices.length) return false;
    if (kind === "Meal prep" && recipe.foodStyle !== "cook-once" && (recipe.servings ?? 1) < 4) return false;
    if (kind === "Snack" && (recipe.category === "Dinner" || (recipe.cookingTime ?? Infinity) > 12)) return false;
    const query = search.trim().toLowerCase();
    return !query || [recipe.name, ...recipe.ingredients.flat()].some((name) => name.toLowerCase().includes(query));
  }).sort((a, b) => a.recipe.name.localeCompare(b.recipe.name));

  const selections = Object.values(selected);

  function updateOptions<K extends keyof GeneratorOptions>(key: K, value: GeneratorOptions[K]) {
    setOptions((previous) => ({ ...previous, [key]: value }));
    setLimit(12);
  }

  function saveSelected() {
    if (!selections.length || selections.some(({ servings }) => typeof servings !== "number" || !Number.isInteger(servings) || servings < 1 || servings > 100)) return;
    addMeals(selections.map(({ servings, ...selection }) => ({ ...selection, servings: Number(servings) })));
    setStatus("Added " + selections.length + (selections.length === 1 ? " meal" : " meals") + " to the weekly menu.");
    setSelected({});
    onSaved?.();
  }

  return (
    <section className="cafe-card weekly-panel">
      <h3>{replacing ? "Replace " + replacing.recipe.name : "Build Our Grocery List"}</h3>
      <p>Pick what sounds good. The pantry can catch up later.</p>
      <div className="weekly-filters">
        <label className="kitchen-field">
          Meal type
          <select value={kind} onChange={(event) => { setKind(event.target.value as PlanCategory | "Any"); setLimit(12); }}>
            <option value="Any">All meal types</option>
            {planCategories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label className="kitchen-field">
          Find a meal or ingredient
          <input value={search} onChange={(event) => { setSearch(event.target.value); setLimit(12); }} />
        </label>
      </div>
      <MealPreferences options={options} update={updateOptions} />
      <p>{matches.length} matching meals{!replacing && " · " + selections.length + " selected"}</p>
      {selections.length > 0 && (
        <div className="weekly-selection">
          <h4>Selected for the menu</h4>
          {selections.map((selection) => (
            <div className="weekly-actions" key={selection.recipe.id}>
              <strong>{selection.recipe.name}</strong>
              <label className="kitchen-field weekly-servings">
                Servings
                <input type="number" min={1} max={100} value={selection.servings} onChange={(event) => {
                  const value = event.target.value === "" ? "" : event.target.valueAsNumber;
                  setSelected((previous) => ({ ...previous, [selection.recipe.id]: { ...selection, servings: value } }));
                }} />
              </label>
              <label className="kitchen-field">
                Meal type
                <select value={selection.category} onChange={(event) => {
                  const category = event.target.value as PlanCategory;
                  setSelected((previous) => ({ ...previous, [selection.recipe.id]: { ...selection, category } }));
                }}>
                  {planCategories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              <button className="cafe-secondary-button" type="button" onClick={() => setSelected((previous) => {
                const next = { ...previous };
                delete next[selection.recipe.id];
                return next;
              })}>Remove</button>
            </div>
          ))}
          <button className="primary-button" type="button" onClick={saveSelected} disabled={selections.some(({ servings }) =>
            typeof servings !== "number" || !Number.isInteger(servings) || servings < 1 || servings > 100
          )}>Save selected meals</button>
        </div>
      )}
      {status && <p role="status">{status}</p>}
      <ul className="weekly-list">
        {matches.slice(0, limit).map(({ recipe: candidate, savedId, sides }) => {
          const recipe = recipeSnapshot(candidate, savedId);
          const alreadySelected = Boolean(selected[recipe.id]);
          const availability = getRecipeAvailability(recipe, ingredients);
          return (
            <li className="weekly-choice" key={recipe.id}>
              <div>
                <strong>{recipe.name}</strong>
                <small>{recipe.category} · {recipe.section}{recipe.cookingTime !== undefined && " · " + recipe.cookingTime + " min"}</small>
                <small>{availability.ready ? "In stock" : availability.missing.length + " ingredients missing"}</small>
                {sides.length > 0 && <small>With {sides.map(({ name }) => name).join(" and ")}</small>}
              </div>
              {replacing ? (
                <button className="cafe-secondary-button" type="button" onClick={() => { replaceMeal(replacing.id, recipe, sides); onSaved?.(); }}>Use this meal</button>
              ) : (
                <button className="cafe-secondary-button" type="button" aria-pressed={alreadySelected} onClick={() => setSelected((previous) => {
                  if (previous[recipe.id]) {
                    const next = { ...previous };
                    delete next[recipe.id];
                    return next;
                  }
                  return { ...previous, [recipe.id]: { recipe, sides, category: kind === "Any" ? recipe.category : kind, servings: recipe.servings ?? 1 } };
                })}>{alreadySelected ? "Selected" : "Select meal"}</button>
              )}
            </li>
          );
        })}
      </ul>
      {matches.length === 0 && <p>Nothing matches those filters. Try a different meal type, craving, or recipe source.</p>}
      {matches.length > limit && <button className="cafe-secondary-button" type="button" onClick={() => setLimit((previous) => previous + 12)}>Show more meals</button>}
    </section>
  );
}
