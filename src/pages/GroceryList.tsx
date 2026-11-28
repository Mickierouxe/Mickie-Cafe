
import { Link } from "react-router-dom";
import GroceryHaul from "../components/GroceryHaul";
import { useWeeklyKitchen } from "../context/WeeklyKitchenContext";
import IngredientOut from "../components/IngredientOut";
import { combinedQuantities, groceryNeeds, ingredientKey, plannedMealLabels } from "../utils/weeklyKitchen";
import { useState } from "react";
import {
  Plus,
  Trash2,
  ShoppingBasket,
  CheckCircle2,
  PackagePlus,
  Printer,
  CalendarPlus,
} from "lucide-react";

import { useKitchen } from "../context/KitchenContext";
import "../styles/groceries.css";

export default function GroceryList() {
  const {
    ingredients,
    groceryItems,
    addGroceryItem,
    addMissingStaples,
    toggleGroceryItem,
    removeGroceryItem,
    finishShopping,
    clearGroceryList,
  } = useKitchen();

  const [newItem, setNewItem] = useState("");
  const [menuStatus, setMenuStatus] = useState("");
  const { meals, confirmGroceries } = useWeeklyKitchen();
  const activeMeals = meals.filter((meal) => !meal.completionId);
  const newNeeds = new Set(groceryNeeds(activeMeals, ingredients).filter((addition) => !groceryItems.some((item) =>
    ingredientKey(item.name) === ingredientKey(addition.name) && item.plannedNeeds?.some((need) => need.mealId === addition.plannedNeed?.mealId)
  )).map((addition) => ingredientKey(addition.name))).size;

  const checkedCount = groceryItems.filter(
    (item) => item.checked
  ).length;

  const progress = groceryItems.length
    ? (checkedCount / groceryItems.length) * 100
    : 0;

  const organizedItems = groceryItems.map((item) => {
    const ingredient = ingredients.find(
      (ingredient) => ingredient.id === item.ingredientId
    );

    return {
      ...item,
      name: ingredient?.name ?? item.name,
      category: ingredient?.category ?? "Extras",
    };
  });

  const categories = [
    ...new Set(organizedItems.map((item) => item.category)),
  ];

  function handleAdd() {
    if (!newItem.trim()) return;

    addGroceryItem(newItem);
    setNewItem("");
  }

  return (
    <div className="grocery-page">
      <header className="grocery-header">
        <span className="eyebrow">
          A LITTLE TRIP TO THE MARKET
        </span>

        <h2>Grocery List</h2>
        <p>Provisions for two, plus whatever the spirits put in the cart.</p>
        <div className="weekly-actions grocery-page-links"><Link to="/weekly?view=menu">Weekly Restock</Link><Link to="/weekly?view=discover">Find more meals</Link><a href="#grocery-haul">Get haul ideas</a></div>
      </header>

      <section className="shopping-progress">
        <div className="shopping-progress-heading">
          <h3>Shopping progress</h3>

          <span>
            {checkedCount} of {groceryItems.length} collected
          </span>
        </div>

        <div className="shopping-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>
      </section>

      <form
        className="grocery-add-form"
        onSubmit={(event) => {
          event.preventDefault();
          handleAdd();
        }}
      >
        <input
          placeholder="Add something to the list..."
          value={newItem}
          onChange={(event) => setNewItem(event.target.value)}
          list="grocery-suggestions"
          aria-label="Grocery item"
        />

        <datalist id="grocery-suggestions">
          {ingredients.map((item) => (
            <option key={item.id} value={item.name} />
          ))}
        </datalist>

        <button className="primary-button" type="submit">
          <Plus size={18} />
          Add
        </button>
      </form>

      <div className="grocery-toolbar">
        {activeMeals.length > 0 && <button className="grocery-secondary-button" type="button" onClick={() => {
          const count = confirmGroceries(activeMeals.map(({ id }) => id));
          setMenuStatus(count ? "Weekly groceries are on your checklist." : "No weekly ingredients to add right now.");
        }}>
          <CalendarPlus size={17} />
          {newNeeds ? "Add missing from weekly menu (" + newNeeds + ")" : "Update from weekly menu"}
        </button>}
        <button className="grocery-secondary-button" type="button" disabled={!groceryItems.length} onClick={() => window.print()}>
          <Printer size={17} /> Print / Save PDF
        </button>
        <button
          className="grocery-secondary-button"
          onClick={addMissingStaples}
        >
          <PackagePlus size={17} />
          Replenish missing staples
        </button>

        {groceryItems.length > 0 && (
          <button
            className="grocery-clear-button"
            onClick={() => {
              if (
                window.confirm("Clear your entire grocery list?")
              ) {
                clearGroceryList();
              }
            }}
          >
            Clear list
          </button>
        )}
      </div>

      {menuStatus && <p className="grocery-menu-status" role="status">{menuStatus}</p>}

      <div className="grocery-grid">
        {categories.map((category) => {
          const items = organizedItems.filter(
            (item) => item.category === category
          );

          return (
            <section
              className="grocery-category"
              key={category}
            >
              <div className="grocery-category-heading">
                <h3>{category}</h3>

                <span>
                  {items.filter((item) => item.checked).length}
                  /{items.length}
                </span>
              </div>

              {items.map((item) => (
                <div className="grocery-row" key={item.id}>
                  <label
                    className={`grocery-check ${
                      item.checked ? "checked" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleGroceryItem(item.id)}
                    />

                    <span>
                      {item.name}
                      {Boolean(item.plannedNeeds?.length) && <small className="grocery-plan-note">
                        {combinedQuantities(item.plannedNeeds ?? []).join(" + ") || "Quantity not specified"}
                        {" · For "}{plannedMealLabels(item.plannedNeeds ?? []).join(", ")}
                      </small>}
                    </span>
                  </label>

                  <IngredientOut id={item.ingredientId} name={item.name} />
                  <button
                    className="grocery-remove"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeGroceryItem(item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </section>
          );
        })}
      </div>

      {groceryItems.length === 0 && (
        <div className="grocery-empty">
          <ShoppingBasket size={42} strokeWidth={1.2} />

          <h3>Your basket is empty</h3>

          <p>
            Add ingredients from your kitchen or start a
            little shopping list of your own.
          </p>
        </div>
      )}

      {groceryItems.length > 0 && (
        <div className="shopping-footer">
          <div>
            <strong>{checkedCount} items collected</strong>

            <p>
              Purchased kitchen ingredients will be marked
              as in stock.
            </p>
          </div>

          <button
            className="primary-button"
            disabled={checkedCount === 0}
            onClick={finishShopping}
          >
            <CheckCircle2 size={18} />
            Finish shopping
          </button>
        </div>
      )}
      <GroceryHaul />

      <article className="grocery-print-list" aria-hidden="true">
        <h1>The Mickie Café</h1>
        <h2>Shopping checklist</h2>
        <p>{checkedCount} of {groceryItems.length} collected</p>
        {categories.map((category) => (
          <section key={category}>
            <h3>{category}</h3>
            <ul>
              {organizedItems.filter((item) => item.category === category).map((item) => (
                <li className={item.checked ? "printed-checked" : undefined} key={item.id}>
                  <span className="printed-checkbox">{item.checked ? "✓" : ""}</span>
                  <div>
                    <strong>{item.name}</strong>
                    {!!item.plannedNeeds?.length && <small>
                      {combinedQuantities(item.plannedNeeds).join(" + ") || "Quantity not specified"}
                      {" · For "}{plannedMealLabels(item.plannedNeeds).join(", ")}
                    </small>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </div>
  );
}
