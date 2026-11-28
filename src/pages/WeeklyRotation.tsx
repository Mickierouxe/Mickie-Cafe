
import { useState, useEffect } from "react";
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
  } = useKitchen();

  const [selected, setSelected] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("mickie-cafe-rotation") ?? "[]"
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "mickie-cafe-rotation",
      JSON.stringify(selected)
    );
  }, [selected]);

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

  function toggleSelection(id: string) {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id]
    );
  }

  return (
    <div className="cafe-page">
      <header className="cafe-header">
        <span className="eyebrow">A FRESH LITTLE START</span>
        <h2>Weekly Rotation</h2>
        <p>Pick what sounds good this week.</p>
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
                  <button
                    className={`rotation-option ${
                      isSelected ? "selected" : ""
                    }`}
                    key={item.id}
                    aria-pressed={isSelected}
                    onClick={() => toggleSelection(item.id)}
                  >
                    <span className="rotation-check">
                      {isSelected && <Check size={14} />}
                    </span>

                    <span>{item.name}</span>

                    {item.inStock && (
                      <small>In stock</small>
                    )}
                  </button>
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
              setSelected([]);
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
