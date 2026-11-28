
import { Link } from "react-router-dom";
import IngredientOut from "../components/IngredientOut";
import { ShoppingBasket, Check, RotateCcw } from "lucide-react";
import { useKitchen } from "../context/KitchenContext";
import "../styles/cafe.css";

const recommendations: Record<string, string> = {
  Proteins: "Choose 2–3",
  Vegetables: "Choose 4–6",
  Fruit: "Choose 2–3",
  "Specialty Dairy": "Choose 2–3",
  "Bread and Bases": "Choose 2–3",
  "Dips and Extras": "Whatever sounds good",
};

export default function WeeklyRotation() {
  const {
    ingredients,
    addGroceryItem,
    groceryItems,
    rotationSelection: selected,
    toggleRotationSelection,
    clearRotationSelection,
  } = useKitchen();

  const rotation = ingredients.filter(
    (item) => item.group === "rotation"
  );

  const categories = [
    ...new Set(rotation.map((item) => item.category)),
  ];

  const chosen = rotation.filter(
    (item) => selected.includes(item.id)
  );

  const missing = chosen.filter(
    (item) => !item.inStock
  );

  const missingToAdd = missing.filter(
    (item) =>
      !groceryItems.some(
        (grocery) =>
          grocery.ingredientId === item.id ||
          grocery.name.toLowerCase() === item.name.toLowerCase()
      )
  );

  return (
    <div className="cafe-page">
      <header className="cafe-header">
        <span className="eyebrow">A FRESH LITTLE START</span>
        <h2>Weekly Rotation</h2>
        <p>Pick the groceries you want in rotation, then decide what to cook with them.</p>
        <Link to="/weekly?view=menu">Open this week’s menu</Link>
      </header>

      <div className="cafe-stats">
        <div className="cafe-stat">
          <strong>{chosen.length}</strong>
          <span>Selected</span>
        </div>
        <div className="cafe-stat">
          <strong>{chosen.length - missing.length}</strong>
          <span>Already in stock</span>
        </div>
        <div className="cafe-stat">
          <strong>{missing.length}</strong>
          <span>To purchase</span>
        </div>
      </div>

      <div className="cafe-grid">
        {categories.map((category) => {
          const items = rotation.filter(
            (item) => item.category === category
          );

          return (
            <section className="cafe-card" key={category}>
              <h3>{category}</h3>

              <p className="meal-description">
                {recommendations[category] ?? "Your choice"}
                {" · "}
                {items.filter((item) =>
                  selected.includes(item.id)
                ).length} selected
              </p>

              {items.map((item) => {
                const isSelected = selected.includes(item.id);

                return (
                  <div className="weekly-rotation-row" key={item.id}>
                  <button
                    className={`rotation-option ${
                      isSelected ? "selected" : ""
                    }`}
                    aria-pressed={isSelected}
                    onClick={() => toggleRotationSelection(item.id)}
                  >
                    <span className="rotation-check">
                      {isSelected && <Check size={14} />}
                    </span>

                    <span>{item.name}</span>

                    {item.inStock && (
                      <small>In stock</small>
                    )}
                  </button>
                  <IngredientOut id={item.id} name={item.name} />
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>

      <div className="cafe-footer">
        <button
          className="cafe-secondary-button"
          onClick={() => {
            if (window.confirm("Start a fresh weekly rotation?")) {
              clearRotationSelection();
            }
          }}
        >
          <RotateCcw size={16} />
          Reset rotation
        </button>

        <button
          className="primary-button"
          disabled={missingToAdd.length === 0}
          onClick={() =>
            missingToAdd.forEach((item) =>
              addGroceryItem(item.name, item.id)
            )
          }
        >
          <ShoppingBasket size={17} />
          Add {missingToAdd.length} missing groceries
        </button>
      </div>
    </div>
  );
}
