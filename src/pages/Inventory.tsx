
import { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import { useKitchen } from "../context/KitchenContext";
import type { Ingredient, IngredientGroup } from "../types";
import "../styles/inventory.css";

const groups: {
  value: IngredientGroup;
  label: string;
}[] = [
  { value: "staples", label: "Permanent Staples" },
  { value: "rotation", label: "Weekly Rotation" },
  { value: "quick-foods", label: "No-Thinking Food" },
];

const defaultCategories: Record<IngredientGroup, string[]> = {
  staples: [
    "Freezer",
    "Pantry",
    "Flavor Makers",
    "Fridge Essentials",
  ],
  rotation: [
    "Proteins",
    "Vegetables",
    "Fruit",
    "Specialty Dairy",
    "Bread and Bases",
    "Dips and Extras",
  ],
  "quick-foods": [
    "Workday Breakfasts",
    "Emergency Lunches",
    "Pantry Snacks",
    "Fridge Snacks",
  ],
};

export default function Inventory() {
  const {
    ingredients,
    toggleIngredient,
    addIngredient,
    updateIngredient,
    deleteIngredient,
  } = useKitchen();

  const [activeGroup, setActiveGroup] =
    useState<IngredientGroup>("staples");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [formGroup, setFormGroup] =
    useState<IngredientGroup>("staples");

  const stockedCount = ingredients.filter(
    (item) => item.inStock
  ).length;

  const filteredIngredients = ingredients.filter((item) => {
    const matchesGroup = item.group === activeGroup;

    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "stocked" && item.inStock) ||
      (filter === "missing" && !item.inStock);

    return matchesGroup && matchesSearch && matchesFilter;
  });

  const categories = [
    ...new Set(
      filteredIngredients.map((item) => item.category)
    ),
  ];

  const formCategories = [
    ...new Set([
      ...defaultCategories[formGroup],
      ...ingredients
        .filter((item) => item.group === formGroup)
        .map((item) => item.category),
    ]),
  ];

  function openAddForm() {
    setEditingId(null);
    setName("");
    setCategory(defaultCategories[activeGroup][0]);
    setFormGroup(activeGroup);
    setShowForm(true);
  }

  function openEditForm(item: Ingredient) {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setFormGroup(item.group);
    setShowForm(true);
  }

  function saveIngredient() {
    if (!name.trim() || !category.trim()) return;

    const values = {
      name: name.trim(),
      category: category.trim(),
      group: formGroup,
    };

    if (editingId) {
      updateIngredient(editingId, values);
    } else {
      addIngredient({
        ...values,
        inStock: false,
      });
    }

    setActiveGroup(formGroup);
    setSearch("");
    setFilter("all");
    setShowForm(false);
  }

  return (
    <div className="inventory-page">
      <header className="inventory-header">
        <div>
          <span className="eyebrow">YOUR LITTLE CAFÉ</span>
          <h2>My Kitchen</h2>
          <p>A little of everything you love.</p>
        </div>

        <button
          className="primary-button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add ingredient
        </button>
      </header>

      <div className="inventory-stats">
        <div className="inventory-stat">
          <strong>{ingredients.length}</strong>
          <span>Total ingredients</span>
        </div>

        <div className="inventory-stat">
          <strong>{stockedCount}</strong>
          <span>In stock</span>
        </div>

        <div className="inventory-stat">
          <strong>
            {ingredients.length - stockedCount}
          </strong>
          <span>Out of stock</span>
        </div>
      </div>

      <div className="inventory-tabs">
        {groups.map((group) => (
          <button
            key={group.value}
            className={
              activeGroup === group.value ? "active" : ""
            }
            onClick={() => setActiveGroup(group.value)}
          >
            {group.label}
          </button>
        ))}
      </div>

      <div className="inventory-toolbar">
        <div className="inventory-search">
          <Search size={18} />

          <input
            placeholder="Find an ingredient..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <select
          aria-label="Filter inventory"
          value={filter}
          onChange={(event) =>
            setFilter(event.target.value)
          }
        >
          <option value="all">All ingredients</option>
          <option value="stocked">In stock</option>
          <option value="missing">Out of stock</option>
        </select>
      </div>

      <div className="inventory-grid">
        {categories.map((categoryName) => {
          const categoryItems = filteredIngredients.filter(
            (item) => item.category === categoryName
          );

          const available = categoryItems.filter(
            (item) => item.inStock
          ).length;

          return (
            <section
              className="inventory-category"
              key={categoryName}
            >
              <div className="category-heading">
                <h3>{categoryName}</h3>
                <span>
                  {available}/{categoryItems.length}
                </span>
              </div>

              <div className="category-progress">
                <div
                  style={{
                    width: `${
                      (available / categoryItems.length) * 100
                    }%`,
                  }}
                />
              </div>

              {categoryItems.map((item) => (
                <div
                  className="ingredient-row"
                  key={item.id}
                >
                  <label className="ingredient-check">
                    <input
                      type="checkbox"
                      checked={item.inStock}
                      onChange={() =>
                        toggleIngredient(item.id)
                      }
                    />

                    <span>{item.name}</span>
                  </label>

                  <div className="ingredient-actions">
                    <button
                      title="Edit ingredient"
                      aria-label={`Edit ${item.name}`}
                      onClick={() => openEditForm(item)}
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      title="Delete ingredient"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Remove ${item.name} from your kitchen?`
                          )
                        ) {
                          deleteIngredient(item.id);
                        }
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>

      {filteredIngredients.length === 0 && (
        <div className="inventory-empty">
          No ingredients found.
        </div>
      )}

      {showForm && (
        <div className="inventory-modal-overlay">
          <form
            className="inventory-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Ingredient editor"
            onSubmit={(event) => {
              event.preventDefault();
              saveIngredient();
            }}
          >
            <div className="modal-heading">
              <h3>
                {editingId
                  ? "Edit ingredient"
                  : "Add an ingredient"}
              </h3>

              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>
              Ingredient name
              <input
                autoFocus
                required
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Loading things..."
              />
            </label>

            <label>
              Inventory group
              <select
                value={formGroup}
                onChange={(event) => {
                  const group = event.target
                    .value as IngredientGroup;

                  setFormGroup(group);
                  setCategory(defaultCategories[group][0]);
                }}
              >
                {groups.map((group) => (
                  <option
                    key={group.value}
                    value={group.value}
                  >
                    {group.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Category
              <input
                required
                list="ingredient-categories"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
              />

              <datalist id="ingredient-categories">
                {formCategories.map((value) => (
                  <option key={value} value={value} />
                ))}
              </datalist>
            </label>

            <button
              className="primary-button"
              type="submit"
            >
              {editingId
                ? "Save changes"
                : "Add to my kitchen"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
