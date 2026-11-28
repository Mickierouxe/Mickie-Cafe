import IngredientOut from "../components/IngredientOut";
import { useState } from "react";
import {
  Coffee,
  Sandwich,
  Cookie,
  Refrigerator,
  ShoppingBasket,
  Check,
  Heart,
  Plus,
} from "lucide-react";

import { useKitchen } from "../context/KitchenContext";
import type { Ingredient } from "../types";
import "../styles/cafe.css";
import "../styles/kitchen-upgrades.css";

const sections = [
  {
    name: "Workday Breakfasts",
    description: "Grab something and get out the door.",
    icon: Coffee,
  },
  {
    name: "Emergency Lunches",
    description: "Lunch without the meal prep.",
    icon: Sandwich,
  },
  {
    name: "Pantry Snacks",
    description: "Something little to keep you going.",
    icon: Cookie,
  },
  {
    name: "Fridge Snacks",
    description: "Ready whenever you are.",
    icon: Refrigerator,
  },
];

const safeFoodIdeas = ["Malt-O-Meal", "Buttered toast", "Instant mac and cheese", "Applesauce pouches"];

function foodKey(name: string) {
  return name.trim().toLowerCase().replace(/[\s\p{Dash_Punctuation}]+/gu, " ");
}

export default function QuickFoods() {
  const {
    ingredients,
    groceryItems,
    toggleIngredient,
    addIngredient,
    updateIngredient,
    addGroceryItem,
  } = useKitchen();

  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [name, setName] = useState("");
  const [inStock, setInStock] = useState(true);
  const existing = ingredients.find((item) => foodKey(item.name) === foodKey(name));
  const safeFoods = ingredients.filter((item) => item.safeFood).sort((a, b) => a.name.localeCompare(b.name));

  const quickFoods = ingredients.filter(
    (item) => item.group === "quick-foods" && !item.safeFood
  );

  const available = [...quickFoods, ...safeFoods].filter(
    (item) => item.inStock
  );

  const extraSections = [
    ...new Set(quickFoods.map((item) => item.category)),
  ]
    .filter((name) => !sections.some((item) => item.name === name))
    .map((name) => ({
      name,
      description: "Something easy.",
      icon: Cookie,
    }));

  function saveSafeFood() {
    const cleanName = name.trim();
    if (!cleanName || existing?.safeFood) return;

    if (existing) {
      updateIngredient(existing.id, { safeFood: true });
    } else {
      addIngredient({ name: cleanName, group: "quick-foods", category: "Easy Meals", inStock, safeFood: true });
    }

    if (!(existing?.inStock ?? inStock)) setOnlyAvailable(false);
    setName("");
    setInStock(true);
  }

  function renderFood(item: Ingredient) {
    const onList = groceryItems.some(
      (grocery) =>
        grocery.ingredientId === item.id ||
        grocery.name.toLowerCase() ===
          item.name.toLowerCase()
    );

    return (
      <div className="quick-food-row" key={item.id}>
        <label className="quick-food-check">
          <input
            type="checkbox"
            checked={item.inStock}
            onChange={() => toggleIngredient(item.id)}
          />
          <span>{item.name}</span>
        </label>

        <IngredientOut id={item.id} name={item.name} />
        <button
          className="quick-food-action"
          disabled={onList}
          aria-label={`Add ${item.name} to groceries`}
          title={onList
            ? "Already on grocery list"
            : "Add to grocery list"}
          onClick={() =>
            addGroceryItem(item.name, item.id)
          }
        >
          {onList
            ? <Check size={17} />
            : <ShoppingBasket size={17} />}
        </button>
      </div>
    );
  }

  return (
    <div className="cafe-page">
      <header className="cafe-header">
        <span className="eyebrow">
          GOOD FOOD WITHOUT THE EFFORT
        </span>
        <h2>Bare Minimum Meals</h2>
        <p>Your kitchen should work even when you do zero meal prep.</p>
      </header>

      <div className="quick-food-banner">
        <Coffee size={32} strokeWidth={1.3} />
        <div>
          <h3>{available.length} easy options available</h3>
        </div>
      </div>

      <div className="cafe-tabs">
        <button
          className={onlyAvailable ? "active" : ""}
          aria-pressed={onlyAvailable}
          onClick={() => setOnlyAvailable(true)}
        >
          Available now
        </button>

        <button
          className={!onlyAvailable ? "active" : ""}
          aria-pressed={!onlyAvailable}
          onClick={() => setOnlyAvailable(false)}
        >
          All quick foods
        </button>
      </div>

      <section className="cafe-card safe-food-card">
        <div className="kitchen-heading">
          <h3>Safe Foods</h3>
          <Heart size={22} aria-hidden="true" />
        </div>
        <p>For when the only thing that sounds good is the thing you already know sounds good.</p>

        <form className="safe-food-form" onSubmit={(event) => {
          event.preventDefault();
          saveSafeFood();
        }}>
          <label className="kitchen-field">
            Food name
            <input
              list="safe-food-inventory"
              placeholder="e.g. Malt-O-Meal"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
          <datalist id="safe-food-inventory">
            {ingredients.filter((item) => !item.safeFood).map((item) => (
              <option key={item.id} value={item.name} />
            ))}
          </datalist>
          {existing ? (
            <small aria-live="polite">
              {existing.safeFood ? "Already in Safe Foods." : "This will use the food already in your stash."}
            </small>
          ) : (
            <label className="quick-food-check">
              <input type="checkbox" checked={inStock} onChange={(event) => setInStock(event.target.checked)} />
              Currently in stock
            </label>
          )}
          <button className="primary-button" type="submit" disabled={!name.trim() || existing?.safeFood}>
            <Plus size={17} />
            Add safe food
          </button>
        </form>

        {safeFoods.length === 0 && (
          <div className="safe-food-ideas">
            {safeFoodIdeas.map((idea) => (
              <button key={idea} className="cafe-secondary-button" type="button" onClick={() => setName(idea)}>
                {idea}
              </button>
            ))}
          </div>
        )}

        {safeFoods.some((item) => !onlyAvailable || item.inStock)
          ? safeFoods.filter((item) => !onlyAvailable || item.inStock).map(renderFood)
          : safeFoods.length > 0 && <p className="cafe-empty">Your safe foods are out of stock. Find them under All quick foods.</p>}
      </section>

      <div className="cafe-grid">
        {[...sections, ...extraSections].map(
          ({ name, description, icon: Icon }) => {
            const items = quickFoods.filter(
              (item) =>
                item.category === name &&
                (!onlyAvailable || item.inStock)
            );

            return (
              <section className="cafe-card" key={name}>
                <div className="quick-food-icon">
                  <Icon size={24} strokeWidth={1.5} />
                </div>

                <h3>{name}</h3>
                <p className="meal-description">{description}</p>

                {items.length === 0 && (
                  <p className="cafe-empty">
                    Nothing available right now.
                  </p>
                )}

                {items.map(renderFood)}
              </section>
            );
          }
        )}
      </div>
    </div>
  );
}
