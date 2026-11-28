
import { useState } from "react";
import {
  Coffee,
  Sandwich,
  Cookie,
  Refrigerator,
  ShoppingBasket,
  Check,
} from "lucide-react";

import { useKitchen } from "../context/KitchenContext";
import "../styles/cafe.css";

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

export default function QuickFoods() {
  const {
    ingredients,
    groceryItems,
    toggleIngredient,
    addGroceryItem,
  } = useKitchen();

  const [onlyAvailable, setOnlyAvailable] = useState(true);

  const quickFoods = ingredients.filter(
    (item) => item.group === "quick-foods"
  );

  const available = quickFoods.filter(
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

  return (
    <div className="cafe-page">
      <header className="cafe-header">
        <span className="eyebrow">
          GOOD FOOD WITHOUT THE EFFORT
        </span>
        <h2>No-Thinking Food</h2>
        <p>Your kitchen should work even when you do zero meal prep.</p>
      </header>

      <div className="quick-food-banner">
        <Coffee size={32} strokeWidth={1.3} />
        <div>
          <h3>{available.length} easy options available</h3>
          <p>Something simple is always an option.</p>
        </div>
      </div>

      <div className="cafe-tabs">
        <button
          className={onlyAvailable ? "active" : ""}
          onClick={() => setOnlyAvailable(true)}
        >
          Available now
        </button>

        <button
          className={!onlyAvailable ? "active" : ""}
          onClick={() => setOnlyAvailable(false)}
        >
          All quick foods
        </button>
      </div>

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

                {items.map((item) => {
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
                })}
              </section>
            );
          }
        )}
      </div>
    </div>
  );
}
