
import IngredientOut from "../components/IngredientOut";
import { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ShoppingBasket,
  Check,
} from "lucide-react";

import { useKitchen } from "../context/KitchenContext";
import type { Ingredient, IngredientGroup } from "../types";
import { cafeCopy } from "../data/cafeCopy";
import "../styles/inventory.css";
import "../styles/cafe.css";
import "../styles/kitchen-upgrades.css";


const groups: { id: IngredientGroup | "all"; label: string }[] = [
  { id: "all", label: "All Ingredients" },
  { id: "staples", label: "Staples" },
  { id: "rotation", label: "Weekly Rotation" },
  { id: "quick-foods", label: "Quick Foods" },
];

const groupLabels: Record<IngredientGroup, string> = {
  staples: "Staples",
  rotation: "Weekly Rotation",
  "quick-foods": "Quick Foods",
};

export default function Inventory() {
  const {
    ingredients,
    toggleIngredient,
    addIngredient,
    updateIngredient,
    deleteIngredient,
    groceryItems,
    addGroceryItem,
  } = useKitchen();

  const [activeGroup, setActiveGroup] =
    useState<IngredientGroup | "all">("all");

  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Ingredient | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [group, setGroup] = useState<IngredientGroup>("staples");
  const [inStock, setInStock] = useState(true);
  const [safeFood, setSafeFood] = useState(false);
  const [error, setError] = useState("");

  const query = search.trim().toLowerCase();
  const isSearching = query.length > 0;

  const filtered = ingredients
    .filter((item) => {
      const matchesGroup =
        isSearching ||
        activeGroup === "all" ||
        item.group === activeGroup;

      const matchesSearch =
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      const matchesStock =
        isSearching ||
        stockFilter === "all" ||
        (stockFilter === "in" && item.inStock) ||
        (stockFilter === "out" && !item.inStock);

      return matchesGroup && matchesSearch && matchesStock;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const categories = [
    ...new Set(filtered.map((item) => item.category)),
  ].sort();

  const categorySuggestions = [
    ...new Set(
      ingredients
        .filter((item) => item.group === group)
        .map((item) => item.category)
    ),
  ].sort();

  function openAdd(prefill = "") {
    setEditing(null);
    setName(prefill);
    setCategory("");
    setGroup(activeGroup === "all" ? "staples" : activeGroup);
    setInStock(true);
    setSafeFood(false);
    setError("");
    setModalOpen(true);
  }

  function openEdit(item: Ingredient) {
    setEditing(item);
    setName(item.name);
    setCategory(item.category);
    setGroup(item.group);
    setInStock(item.inStock);
    setSafeFood(Boolean(item.safeFood));
    setError("");
    setModalOpen(true);
  }

  function saveIngredient() {
    const cleanName = name.trim();
    const cleanCategory = category.trim();

    if (!cleanName || !cleanCategory) {
      setError("Please enter a name and category.");
      return;
    }

    const duplicate = ingredients.some(
      (item) =>
        item.id !== editing?.id &&
        item.name.toLowerCase() === cleanName.toLowerCase()
    );

    if (duplicate) {
      setError("This ingredient already exists in your kitchen.");
      return;
    }

    const values = {
      name: cleanName,
      category: cleanCategory,
      group,
      inStock,
      safeFood,
    };

    if (editing) {
      updateIngredient(editing.id, values);
    } else {
      addIngredient(values);
    }

    setModalOpen(false);
  }

  return (
    <div className="cafe-page">
      <header className="cafe-header kitchen-heading">
        <div>
          <span className="eyebrow">YOUR LITTLE KITCHEN</span>
          <h2>{cafeCopy.inventory.title}</h2>
          <p>{cafeCopy.inventory.subtitle}</p>
        </div>

        <button
          className="primary-button"
          onClick={() => openAdd()}
        >
          <Plus size={18} />
          Add ingredient
        </button>
      </header>

      <div className="cafe-stats">
        <div className="cafe-stat">
          <strong>{ingredients.length}</strong>
          <span>Total ingredients</span>
        </div>

        <div className="cafe-stat">
          <strong>
            {ingredients.filter((item) => item.inStock).length}
          </strong>
          <span>In stock</span>
        </div>

        <div className="cafe-stat">
          <strong>
            {ingredients.filter((item) => !item.inStock).length}
          </strong>
          <span>Out of stock</span>
        </div>
      </div>

      <div className="cafe-toolbar">
        <div className="cafe-search">
          <Search size={18} />

          <input
            placeholder="Search your entire kitchen..."
            aria-label="Search ingredients"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {search && (
            <button
              className="kitchen-icon-button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <select
          value={stockFilter}
          disabled={isSearching}
          aria-label="Stock filter"
          onChange={(event) => setStockFilter(event.target.value)}
        >
          <option value="all">All stock levels</option>
          <option value="in">In stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      <div className="cafe-tabs">
        {groups.map((item) => (
          <button
            key={item.id}
            className={
              (isSearching ? item.id === "all" : activeGroup === item.id)
                ? "active"
                : ""
            }
            onClick={() => {
              setActiveGroup(item.id);
              setSearch("");
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isSearching && (
        <div className="inventory-search-info">
          Searching your entire kitchen · {filtered.length} results
        </div>
      )}

      <div className="cafe-grid">
        {categories.map((itemCategory) => (
          <section className="cafe-card" key={itemCategory}>
            <h3>{itemCategory}</h3>

            {filtered
              .filter((item) => item.category === itemCategory)
              .map((item) => {
                const onGroceryList = groceryItems.some(
                  (grocery) =>
                    grocery.ingredientId === item.id ||
                    grocery.name.toLowerCase() === item.name.toLowerCase()
                );

                return (
                  <div className="kitchen-ingredient-row" key={item.id}>
                    <label className="quick-food-check">
                      <input
                        type="checkbox"
                        checked={item.inStock}
                        onChange={() => toggleIngredient(item.id)}
                      />

                      <div>
                        <span>{item.name}</span>

                        <small className="ingredient-group-label">
                          {groupLabels[item.group]}
                        </small>
                      </div>
                    </label>

                    <div className="kitchen-row-actions">
                      <IngredientOut id={item.id} name={item.name} />
                      <button
                        className="kitchen-icon-button"
                        disabled={onGroceryList}
                        title="Add to groceries"
                        aria-label={`Add ${item.name} to groceries`}
                        onClick={() => addGroceryItem(item.name, item.id)}
                      >
                        {onGroceryList
                          ? <Check size={16} />
                          : <ShoppingBasket size={16} />}
                      </button>

                      <button
                        className="kitchen-icon-button"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => openEdit(item)}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        className="kitchen-icon-button danger"
                        aria-label={`Delete ${item.name}`}
                        onClick={() => {
                          if (window.confirm(`Delete ${item.name}?`)) {
                            deleteIngredient(item.id);
                          }
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
          </section>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="cafe-empty">
          <p>No matching ingredients.</p>

          <button
            className="cafe-secondary-button"
            onClick={() => openAdd(search.trim())}
          >
            <Plus size={16} />
            {search.trim()
              ? `Create "${search.trim()}"`
              : "Add an ingredient"}
          </button>
        </div>
      )}

      {modalOpen && (
        <div className="kitchen-modal-overlay">
          <form
            className="kitchen-modal"
            onSubmit={(event) => {
              event.preventDefault();
              saveIngredient();
            }}
          >
            <div className="kitchen-heading">
              <h3>{editing ? "Edit ingredient" : "New ingredient"}</h3>

              <button
                type="button"
                className="kitchen-icon-button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <label className="kitchen-field">
              Ingredient name
              <input
                autoFocus
                required
                value={name}
                placeholder="e.g. Burrata"
                onChange={(event) => setName(event.target.value)}
              />
            </label>

            <label className="kitchen-field">
              Inventory group
              <select
                value={group}
                onChange={(event) => {
                  setGroup(event.target.value as IngredientGroup);
                  setCategory("");
                }}
              >
                <option value="staples">Permanent Staples</option>
                <option value="rotation">Weekly Rotation</option>
                <option value="quick-foods">Quick Foods</option>
              </select>
            </label>

            <label className="kitchen-field">
              Category
              <input
                required
                list="ingredient-categories"
                value={category}
                placeholder="Choose or create a category"
                onChange={(event) => setCategory(event.target.value)}
              />

              <datalist id="ingredient-categories">
                {categorySuggestions.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </label>

            <label className="quick-food-check">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(event) => setInStock(event.target.checked)}
              />
              Currently in stock
            </label>

            <label className="quick-food-check">
              <input
                type="checkbox"
                checked={safeFood}
                onChange={(event) => setSafeFood(event.target.checked)}
              />
              Show in Safe Foods
            </label>

            {error && <p className="kitchen-error">{error}</p>}

            <button className="primary-button" type="submit">
              <Check size={18} />
              Save ingredient
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
