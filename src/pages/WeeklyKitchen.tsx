import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import MealActions from "../components/MealActions";
import IngredientOut from "../components/IngredientOut";
import WeeklyDiscovery from "../components/WeeklyDiscovery";
import WeeklyRecommendations from "../components/WeeklyRecommendations";
import { useKitchen } from "../context/KitchenContext";
import { splitGroceryNames } from "../utils/groceryHaul";
import { useRecipes } from "../context/RecipeContext";
import { useWeeklyKitchen } from "../context/WeeklyKitchenContext";
import {
  combinedQuantities, groceryNeeds, ingredientKey, mealRequirements, mealStats,
  planCategories, plannedMealLabels, type PlanCategory, type PlannedMeal,
} from "../utils/weeklyKitchen";
import "../styles/cafe.css";
import "../styles/kitchen-upgrades.css";

const views = [
  ["discover", "Build Our Grocery List"],
  ["menu", "Weekly menu"],
  ["history", "Meal history"],
  ["reset", "Weekly reset"],
] as const;

const resetSteps = [
  "Check the perishables",
  "Check the rest of the stash",
  "Review the week",
  "Choose what rolls over",
  "Look at your favorites and usuals",
  "Pick meals for the next week",
  "Confirm groceries",
];

const displayDate = (date: string) => new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

function QuickMealForm() {
  const { addMeals } = useWeeklyKitchen();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<PlanCategory>("Dinner");
  const [saved, setSaved] = useState("");
  return (
    <form className="weekly-actions quick-plan" onSubmit={(event) => {
      event.preventDefault();
      const title = name.trim();
      if (!title) return;
      const recipeCategory = category === "Breakfast" || category === "Lunch" ? category : "Dinner";
      addMeals([{ category, recipe: {
        id: "off-menu:" + ingredientKey(title), name: title, category: recipeCategory,
        section: "Off the menu", servings: 2, ingredients: [], offMenu: true,
      } }]);
      setName("");
      setSaved(title + " is on the menu.");
    }}>
      <label className="kitchen-field">
        Quick meal name
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Chili" maxLength={100} />
      </label>
      <label className="kitchen-field">
        Plan as
        <select value={category} onChange={(event) => setCategory(event.target.value as PlanCategory)}>
          {planCategories.map((kind) => <option key={kind}>{kind}</option>)}
        </select>
      </label>
      <button className="primary-button" disabled={!name.trim()} type="submit">Add meal</button>
      {saved && <p role="status">{saved}</p>}
    </form>
  );
}

function PlanCard({ meal, onReplace }: { meal: PlannedMeal; onReplace: () => void }) {
  const { ingredients } = useKitchen();
  const { updateMeal, removeMeal, addMeals, updateQuickIngredients, confirmGroceries } = useWeeklyKitchen();
  const [newIngredients, setNewIngredients] = useState("");
  const [listStatus, setListStatus] = useState("");
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const requirements = mealRequirements(meal, ingredients);
  const missing = requirements.filter((item) => !item.available).length;
  return (
    <article className="cafe-card weekly-panel">
      <h3>{meal.recipe.name}</h3>
      <p>{meal.completionId ? "Made it" : !requirements.length ? "Ingredients not listed yet" : missing ? missing + " ingredient requirements missing" : "Ready to make"}</p>
      {!meal.completionId && (
        <div className="weekly-actions">
          <label className="kitchen-field">
            Planned as
            <select value={meal.category} onChange={(event) => updateMeal(meal.id, { category: event.target.value as PlanCategory })}>
              {planCategories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="kitchen-field weekly-servings">
            Servings
            <input type="number" min={1} max={100} defaultValue={meal.servings} onBlur={(event) => {
              const value = event.target.valueAsNumber;
              if (!Number.isInteger(value) || value < 1 || value > 100) event.target.value = String(meal.servings);
              else if (value !== meal.servings) updateMeal(meal.id, { servings: value });
            }} />
          </label>
        </div>
      )}
      <details className="weekly-details">
        <summary>Ingredients and prep</summary>
        {!requirements.length && <p>Add ingredients as you figure out what you need.</p>}
        <ul className="weekly-list">
          {requirements.map((item, index) => (
            <li className="weekly-choice" key={index}>
              <div>
                <strong>{item.quantity ? item.quantity + " " : ""}{item.name}</strong>
                <small>{item.available ? "In stock" : "Missing"}{item.dish && " · " + item.dish}</small>
              </div>
              <IngredientOut id={item.ingredientId} name={item.name} />
              {meal.recipe.offMenu && !meal.completionId && !item.dish && <button className="cafe-secondary-button" type="button" onClick={() =>
                updateQuickIngredients(meal.id, meal.recipe.ingredients.filter((_, position) => position !== index).map(([name]) => name))
              }>Remove ingredient</button>}
            </li>
          ))}
        </ul>
        {meal.recipe.instructions && <p className="weekly-instructions">{meal.recipe.instructions}</p>}
        {meal.sides.map((side) => (
          <div key={side.id}>
            <h4>{side.name} · makes {side.servings ?? 1}</h4>
            {side.instructions && <p className="weekly-instructions">{side.instructions}</p>}
          </div>
        ))}
        {meal.recipe.sourceUrl && /^https?:\/\//i.test(meal.recipe.sourceUrl) && (
          <a href={meal.recipe.sourceUrl} target="_blank" rel="noreferrer">Open original recipe</a>
        )}
      </details>
      {meal.recipe.offMenu && !meal.completionId && (
        <form className="weekly-actions quick-plan" onSubmit={(event) => {
          event.preventDefault();
          const names = splitGroceryNames([...meal.recipe.ingredients.map(([name]) => name), newIngredients].join("\n"));
          updateQuickIngredients(meal.id, names);
          setNewIngredients("");
          setListStatus("");
        }}>
          <label className="kitchen-field">
            Add ingredients
            <input value={newIngredients} onChange={(event) => setNewIngredients(event.target.value)} placeholder="e.g. Black beans, tomato sauce" />
          </label>
          <button className="cafe-secondary-button" type="submit" disabled={!newIngredients.trim()}>Add ingredients</button>
        </form>
      )}
      {meal.recipe.offMenu && !meal.completionId && missing > 0 && <button className="cafe-secondary-button" type="button" onClick={() => {
        const count = confirmGroceries([meal.id]);
        setListStatus(count + " items on Shit We Need.");
      }}>Add missing ingredients to groceries</button>}
      {listStatus && <p role="status">{listStatus} <Link to="/groceries">Open shopping list</Link></p>}
      <MealActions recipe={meal.recipe} sides={meal.sides} plan={meal} offerPlanning={false} />
      <div className="weekly-actions">
        <button className="cafe-secondary-button" type="button" onClick={() =>
          addMeals([{ recipe: meal.recipe, sides: meal.sides, servings: meal.servings, category: meal.category }])
        }>Plan another occurrence</button>
        {!meal.completionId && (
          <>
            <button className="cafe-secondary-button" type="button" onClick={onReplace}>Replace</button>
            <button className="cafe-secondary-button" type="button" onClick={() => confirmRemoval ? removeMeal(meal.id) : setConfirmRemoval(true)}>
              {confirmRemoval ? "Confirm remove from menu" : "Remove"}
            </button>
            {confirmRemoval && <button type="button" className="cafe-secondary-button" onClick={() => setConfirmRemoval(false)}>Keep it</button>}
          </>
        )}
      </div>
    </article>
  );
}

function ShoppingReview({ meals, reset = false, onConfirm }: {
  meals: PlannedMeal[];
  reset?: boolean;
  onConfirm: (extras: string[], pantryIds: string[]) => number;
}) {
  const { ingredients, groceryItems, rotationSelection } = useKitchen();
  const [extras, setExtras] = useState<string[]>(() => groceryItems.flatMap((item) =>
    (item.plannedNeeds ?? []).filter((need) => need.force).map((need) => need.mealId + ":" + ingredientKey(item.name))
  ));
  const [pantryIds, setPantryIds] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const byIngredient = new Map<string, { name: string; needs: NonNullable<ReturnType<typeof groceryNeeds>[number]["plannedNeed"]>[] }>();
  for (const addition of groceryNeeds(meals, ingredients, extras)) {
    const key = ingredientKey(addition.name);
    const row = byIngredient.get(key) ?? { name: addition.name, needs: [] };
    if (addition.plannedNeed) row.needs.push(addition.plannedNeed);
    byIngredient.set(key, row);
  }
  const missingStaples = ingredients.filter((item) => item.group === "staples" && !item.inStock);
  const missingRotation = ingredients.filter((item) => item.group === "rotation" && rotationSelection.includes(item.id) && !item.inStock);
  const toggle = (values: string[], key: string, checked: boolean) => checked ? [...values, key] : values.filter((value) => value !== key);

  return (
    <section className="cafe-card weekly-panel">
      <h3>{reset ? "Seal the shopping spell" : "Shopping preview"}</h3>
      <p>Missing ingredients are included. Check any in-stock ingredients you want to buy extra.</p>
      {byIngredient.size > 0 ? (
        <ul className="weekly-list">
          {[...byIngredient.values()].map(({ name, needs }) => (
            <li className="weekly-choice" key={name}>
              <div><strong>{name}</strong><small>{combinedQuantities(needs).join(" + ") || "Quantity not specified"}</small></div>
              <small>{plannedMealLabels(needs).join(", ")}</small>
            </li>
          ))}
        </ul>
      ) : <p>No meal ingredients to buy yet.</p>}
      {meals.length > 0 && (
        <details className="weekly-details">
          <summary>Add ingredients even if they’re in stock</summary>
          {meals.map((meal) => {
            const inStock = [...new Map(mealRequirements(meal, ingredients).filter((item) => item.available).map((item) => [ingredientKey(item.name), item])).values()];
            return inStock.length > 0 && (
              <fieldset key={meal.id} className="weekly-fieldset">
                <legend>{meal.recipe.name}</legend>
                {inStock.map((item) => {
                  const key = meal.id + ":" + ingredientKey(item.name);
                  return <label className="quick-food-check" key={key}>
                    <input type="checkbox" checked={extras.includes(key)} onChange={(event) => setExtras(toggle(extras, key, event.target.checked))} />
                    {item.name}{item.quantity && " · " + item.quantity}
                  </label>;
                })}
              </fieldset>
            );
          })}
        </details>
      )}
      {missingStaples.length > 0 && (
        <details className="weekly-details" open={reset || undefined}>
          <summary>Add selected missing staples</summary>
          <div className="weekly-checks">
            {missingStaples.map((item) => (
              <label className="quick-food-check" key={item.id}>
                <input type="checkbox" checked={pantryIds.includes(item.id)} onChange={(event) => setPantryIds(toggle(pantryIds, item.id, event.target.checked))} />
                {item.name}
              </label>
            ))}
          </div>
        </details>
      )}
      {missingRotation.length > 0 && (
        <details className="weekly-details" open={reset || undefined}>
          <summary>Add missing groceries from This Week’s Obsessions</summary>
          <div className="weekly-checks">
            {missingRotation.map((item) => (
              <label className="quick-food-check" key={item.id}>
                <input type="checkbox" checked={pantryIds.includes(item.id)} onChange={(event) => setPantryIds(toggle(pantryIds, item.id, event.target.checked))} />
                {item.name}
              </label>
            ))}
          </div>
        </details>
      )}
      <button className="primary-button" type="button" onClick={() => {
        const count = onConfirm(extras, pantryIds);
        setStatus(count + (count === 1 ? " grocery item" : " grocery items") + " confirmed. Your other groceries are still on the list.");
      }}>{reset ? "Finish reset and confirm groceries" : "Confirm groceries"}</button>
      {status && <p role="status">{status} <Link to="/groceries">Open grocery list</Link></p>}
    </section>
  );
}

function MealHistory() {
  const { recipes } = useRecipes();
  const { history, undoCompletion } = useWeeklyKitchen();
  const stats = mealStats(history);
  const recipeMap = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  return (
    <section className="cafe-card weekly-panel">
      <h3>We Actually Made This Shit</h3>
      {!history.length && <p>Nothing logged yet. The evidence will appear here.</p>}
      <ul className="weekly-list">
        {history.map((entry) => {
          const stat = stats.get(entry.recipeId);
          return (
            <li key={entry.id} className="weekly-choice">
              <div>
                <strong>{entry.recipe.name}</strong>
                <small>{displayDate(entry.date)} · {entry.servings} servings{(recipeMap.get(entry.recipeId)?.favorite ?? stat?.favorite) && " · Favorite"}</small>
                {stat && <small>Made {stat.count} {stat.count === 1 ? "time" : "times"} · Last made {displayDate(stat.last)}</small>}
                {entry.feedback && <small>{entry.feedback === "loved" ? "Loved it" : entry.feedback === "pass" ? "Pass next time" : "It was okay"}</small>}
                {entry.note && <p>{entry.note}</p>}
              </div>
              <button className="cafe-secondary-button" type="button" onClick={() => undoCompletion(entry.id)}>Undo meal completion</button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PantryReview({ perishables }: { perishables: boolean }) {
  const { ingredients, setIngredientStock } = useKitchen();
  const [query, setQuery] = useState("");
  const items = ingredients.filter((item) => {
    const likelyPerishable = /vegetable|fruit|dairy|deli|fridge|produce|bread|protein/i.test(item.category) && !/freezer|pantry/i.test(item.category);
    return (perishables ? likelyPerishable : true) && item.name.toLowerCase().includes(query.trim().toLowerCase());
  }).sort((a, b) => Number(b.inStock) - Number(a.inStock) || a.name.localeCompare(b.name));
  return (
    <section className="cafe-card weekly-panel">
      <h3>{perishables ? "Check the perishables" : "Check the rest of the stash"}</h3>
      <label className="kitchen-field">Find an ingredient<input value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <ul className="weekly-list weekly-pantry">
        {items.map((item) => (
          <li className="weekly-choice" key={item.id}>
            <div><strong>{item.name}</strong><small>{item.category} · {item.inStock ? "In stock" : "Out of stock"}</small></div>
            {item.inStock
              ? <IngredientOut id={item.id} name={item.name} />
              : <button className="cafe-secondary-button" type="button" onClick={() => setIngredientStock(item.id, true)}>Mark in stock</button>}
          </li>
        ))}
      </ul>
      {!items.length && <p>No matching ingredients.</p>}
    </section>
  );
}

function WeeklyReset() {
  const { meals, history, weekStartedAt, startWeek } = useWeeklyKitchen();
  const [step, setStep] = useState(0);
  const [removeIds, setRemoveIds] = useState<string[]>([]);
  const [finished, setFinished] = useState<number>();
  const current = meals.filter((meal) => !meal.completionId);
  const done = history.filter((meal) => meal.date >= weekStartedAt);
  if (finished !== undefined) return (
    <section className="cafe-card weekly-panel">
      <h3>The cauldron is restocked</h3>
      <p>{finished} grocery items confirmed. The meals you kept rolled into the new weekly menu.</p>
      <div className="weekly-actions"><Link to="/weekly?view=menu">Open weekly menu</Link><Link to="/groceries">Open groceries</Link></div>
    </section>
  );
  return (
    <>
      <div className="cafe-card weekly-panel">
        <h3>Let’s Get Our Shit Together</h3>
        <p>Step {step + 1} of {resetSteps.length} · {resetSteps[step]}</p>
        <progress value={step + 1} max={resetSteps.length} aria-label="Weekly reset progress" />
      </div>
      {step === 0 && <PantryReview key="perishable" perishables />}
      {step === 1 && <PantryReview key="all" perishables={false} />}
      {step === 2 && (
        <section className="cafe-card weekly-panel">
          <h3>What happened this week?</h3>
          <h4>Made</h4>
          {done.length ? <ul>{done.map((meal) => <li key={meal.id}>{meal.recipe.name} · {meal.servings} servings</li>)}</ul> : <p>No meals logged for this cycle yet.</p>}
          <h4>Unfinished</h4>
          {current.length ? <ul>{current.map((meal) => <li key={meal.id}>{meal.recipe.name} · {meal.category}</li>)}</ul> : <p>No unfinished meals.</p>}
        </section>
      )}
      {step === 3 && (
        <section className="cafe-card weekly-panel">
          <h3>Choose what rolls over</h3>
          <p>Checked meals stay on the menu. Your choices take effect when you finish the reset.</p>
          <div className="weekly-checks">
            {current.map((meal) => <label key={meal.id} className="quick-food-check">
              <input type="checkbox" checked={!removeIds.includes(meal.id)} onChange={(event) => {
                setRemoveIds((previous) => event.target.checked ? previous.filter((id) => id !== meal.id) : [...previous, meal.id]);
              }} />
              {meal.recipe.name} · {meal.servings} servings
            </label>)}
          </div>
          {!current.length && <p>The new menu has a clean slate.</p>}
        </section>
      )}
      {step === 4 && <WeeklyRecommendations />}
      {step === 5 && <WeeklyDiscovery />}
      {step === 6 && (
        <ShoppingReview reset meals={current.filter((meal) => !removeIds.includes(meal.id))} onConfirm={(extras, pantryIds) => {
          const count = startWeek(removeIds, extras, pantryIds);
          setFinished(count);
          return count;
        }} />
      )}
      <div className="weekly-actions">
        <button className="cafe-secondary-button" type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        {step < resetSteps.length - 1 && <button className="primary-button" type="button" onClick={() => setStep(step + 1)}>Next</button>}
      </div>
    </>
  );
}

export default function WeeklyKitchen() {
  const [search, setSearch] = useSearchParams();
  const navigate = useNavigate();
  const currentView = search.get("view") ?? "menu";
  const view = views.some(([key]) => key === currentView) ? currentView : "menu";
  const { meals, weekStartedAt, history, confirmGroceries } = useWeeklyKitchen();
  const [replacing, setReplacing] = useState<PlannedMeal>();
  const active = meals.filter((meal) => !meal.completionId);
  const completedIds = new Set(history.filter((meal) => meal.date >= weekStartedAt).map((meal) => meal.id));
  const completed = meals.filter((meal) => meal.completionId && completedIds.has(meal.completionId));

  return (
    <div className="cafe-page weekly-page">
      <header className="cafe-header">
        <h2>The Weekly Restock</h2>
        <p>Summon a meal plan, shop for it, and take credit when you actually cook.</p>
      </header>
      <nav className="cafe-tabs" aria-label="Weekly kitchen">
        {views.map(([key, label]) => <button key={key} type="button" className={view === key ? "active" : ""} aria-pressed={view === key} onClick={() => {
          setReplacing(undefined);
          setSearch({ view: key });
        }}>{label}</button>)}
      </nav>
      {view === "discover" && (
        <>
          {replacing && <button type="button" className="cafe-secondary-button" onClick={() => { setReplacing(undefined); setSearch({ view: "menu" }); }}>Cancel replacement</button>}
          <WeeklyDiscovery replacing={replacing} onSaved={replacing ? () => { setReplacing(undefined); setSearch({ view: "menu" }); } : undefined} />
          <Link to="/weekly?view=menu">Go to weekly menu and review groceries</Link>
        </>
      )}
      {view === "menu" && (
        <>
          <div className="cafe-card weekly-panel">
            <h3>Things We Actually Intended to Eat</h3>
            <p>{active.length} upcoming · {completed.length} made · Cycle started {displayDate(weekStartedAt)}</p>
            <QuickMealForm />
            <div className="weekly-actions">
              <Link to="/weekly?view=discover">Find meals to plan</Link>
              <button className="cafe-secondary-button" type="button" onClick={() => {
                confirmGroceries(active.map(({ id }) => id));
                navigate("/groceries");
              }}>Shop this menu</button>
            </div>
          </div>
          {planCategories.map((category) => {
            const group = active.filter((meal) => meal.category === category);
            if (!group.length) return null;
            return <section key={category}><h3>{category}</h3><div className="cafe-grid">
              {group.map((meal) => <PlanCard key={meal.id + ":" + meal.recipe.id} meal={meal} onReplace={() => { setReplacing(meal); setSearch({ view: "discover" }); }} />)}
            </div></section>;
          })}
          {completed.length > 0 && <section><h3>Made this cycle</h3><div className="cafe-grid">
            {completed.map((meal) => <PlanCard key={meal.id} meal={meal} onReplace={() => {}} />)}
          </div></section>}
          <ShoppingReview meals={active} onConfirm={(extras, pantryIds) => confirmGroceries(active.map(({ id }) => id), extras, pantryIds)} />
          <WeeklyRecommendations />
        </>
      )}
      {view === "history" && <MealHistory />}
      {view === "reset" && <WeeklyReset />}
    </div>
  );
}
