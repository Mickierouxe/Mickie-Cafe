
import MealActions from "../components/MealActions";
import IngredientOut from "../components/IngredientOut";
import { useState } from "react";

import {
  Plus,
  Heart,
  Pencil,
  Trash2,
  Search,
  ShoppingBasket,
  CheckCircle2,
  Circle,
  Clock,
  Users,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useKitchen } from "../context/KitchenContext";
import { useRecipes } from "../context/RecipeContext";
import { foodStyles, type FoodStyle } from "../data/householdRecipes";
import { getRecipeAvailability } from "../utils/recipeAvailability";

import "../styles/cafe.css";
import "../styles/kitchen-upgrades.css";

export default function CafeMenu() {
  const navigate = useNavigate();

  const {
    recipes,
    toggleFavorite,
    deleteRecipe,
  } = useRecipes();

  const {
    ingredients,
    groceryItems,
    addGroceryItem,
  } = useKitchen();

  const [category, setCategory] = useState("All");
  const [foodStyle, setFoodStyle] = useState<FoodStyle | "">("");
  const [availability, setAvailability] = useState("all");
  const [effort, setEffort] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);

  const menu = recipes.map((recipe) => ({
    ...recipe,
    ...getRecipeAvailability(recipe, ingredients),
  }));

  const readyCount = menu.filter((meal) => meal.ready).length;

  const almostCount = menu.filter(
    (meal) =>
      meal.missing.length > 0 &&
      meal.missing.length <= 2
  ).length;

  const filtered = menu
    .filter((meal) => {
      const query = search.trim().toLowerCase();

      return (
        (category === "All" || (category === "Sides" ? meal.role === "side" : meal.role !== "side" && meal.category === category)) &&
        (!foodStyle || meal.foodStyle === foodStyle) &&
        (!favoritesOnly || meal.favorite) &&
        (effort === "all" || meal.effort === effort) &&
        (
          availability === "all" ||
          (availability === "ready" && meal.ready) ||
          (
            availability === "almost" &&
            meal.missing.length > 0 &&
            meal.missing.length <= 2
          )
        ) &&
        (
          meal.name.toLowerCase().includes(query) ||
          meal.ingredients.flat().some((item) =>
            item.toLowerCase().includes(query)
          )
        )
      );
    })
    .sort((a, b) => Number(!a.total) - Number(!b.total) || a.missing.length - b.missing.length);

  function toggleExpanded(id: string) {
    setExpanded((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  return (
    <div className="cafe-page">
      <header className="cafe-header kitchen-heading">
        <div>
          <span className="eyebrow">FRESH FROM YOUR LITTLE KITCHEN</span>
          <h2>The Café Menu</h2>
          <p>What sounds delicious today?</p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate("/menu/new")}
        >
          <Plus size={18} />
          New recipe
        </button>
      </header>

      <div className="cafe-stats">
        {[
          { label: "Ready to make", count: readyCount },
          { label: "Almost ready", count: almostCount },
          { label: "All recipes", count: recipes.length },
        ].map((stat) => (
          <div className="cafe-stat" key={stat.label}>
            <strong>{stat.count}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="cafe-tabs">
        {["All", "Breakfast", "Lunch", "Dinner", "Sides"].map((item) => (
          <button
            key={item}
            className={category === item ? "active" : ""}
            aria-pressed={category === item}
            onClick={() => {
              setCategory(item);
              if (item === "Sides") setFoodStyle("");
            }}
          >
            {item}
          </button>
        ))}

        <button
          className={favoritesOnly ? "active" : ""}
          onClick={() => setFavoritesOnly(!favoritesOnly)}
        >
          ♥ Favorites
        </button>
      </div>

      <div className="cafe-toolbar">
        <div className="cafe-search">
          <Search size={18} />
          <input
            placeholder="Search meals or ingredients..."
            aria-label="Search menu"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {category !== "Sides" && (
          <select value={foodStyle} aria-label="Food style" onChange={(event) => setFoodStyle(event.target.value as FoodStyle | "")}>
            <option value="">All food styles</option>
            {Object.entries(foodStyles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        )}

        <select
          value={availability}
          aria-label="Meal availability"
          onChange={(event) => setAvailability(event.target.value)}
        >
          <option value="all">All meals</option>
          <option value="ready">Ready to make</option>
          <option value="almost">Almost ready</option>
        </select>

        <select
          value={effort}
          aria-label="Effort level"
          onChange={(event) => setEffort(event.target.value)}
        >
          <option value="all">Any effort level</option>
          <option>No thinking</option>
          <option>Stupid easy</option>
          <option>A little effort</option>
          <option>Cooking for fun</option>
        </select>
      </div>

      <div className="cafe-grid">
        {filtered.map((meal) => {
          const isExpanded = expanded.includes(meal.id);

          const missingToAdd = meal.missing.filter(
            (item) =>
              !groceryItems.some(
                (grocery) =>
                  (
                    item.ingredientId &&
                    grocery.ingredientId === item.ingredientId
                  ) ||
                  grocery.name.toLowerCase() === item.name.toLowerCase()
              )
          );

          return (
            <article className="cafe-card" key={meal.id}>
              {meal.imageUrl && (
                <img
                  className="recipe-cover-image"
                  src={meal.imageUrl}
                  alt={meal.name}
                />
              )}

              <div className="kitchen-heading">
                <span className="eyebrow">
                  {meal.role === "side" ? "Side dish" : meal.category + " · " + (meal.foodStyle ? foodStyles[meal.foodStyle] : meal.section)}
                </span>

                <div className="kitchen-row-actions">
                  <button
                    className={`kitchen-icon-button ${meal.favorite ? "is-favorite" : ""}`}
                    aria-label="Toggle favorite"
                    aria-pressed={Boolean(meal.favorite)}
                    onClick={() => toggleFavorite(meal.id)}
                  >
                    <Heart
                      size={18}
                      fill={meal.favorite ? "currentColor" : "none"}
                    />
                  </button>

                  <button
                    className="kitchen-icon-button"
                    aria-label={`Edit ${meal.name}`}
                    onClick={() => navigate(`/menu/${meal.id}/edit`)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="kitchen-icon-button danger"
                    aria-label={`Delete ${meal.name}`}
                    onClick={() => {
                      if (window.confirm(`Delete ${meal.name}?`)) {
                        deleteRecipe(meal.id);
                      }
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <h3>{meal.name}</h3>

              <p className="meal-description">
                {meal.description ||
                  meal.requirements.map((item) => item.name).join(", ")}
              </p>

              <div className="cooking-details">
                {meal.cookingTime !== undefined && (
                  <span>
                    <Clock size={14} />
                    {meal.cookingTime} min
                  </span>
                )}

                {meal.servings && (
                  <span>
                    <Users size={14} />
                    {meal.servings} servings
                  </span>
                )}

                {meal.effort && <span>{meal.effort}</span>}
              </div>

              <div className="cafe-progress">
                <div style={{ width: `${meal.percentage}%` }} />
              </div>

              <div className={`meal-status ${meal.ready ? "ready" : "missing"}`}>
                {!meal.total ? "Ingredient list unavailable" : meal.ready ? (
                  <>
                    <CheckCircle2 size={16} />
                    Ready to make
                  </>
                ) : (
                  `${meal.missing.length} missing ingredient(s)`
                )}
              </div>

              <button
                className="cafe-detail-button"
                onClick={() => toggleExpanded(meal.id)}
              >
                {isExpanded ? "Hide recipe" : "View recipe"}
                {isExpanded
                  ? <ChevronUp size={16} />
                  : <ChevronDown size={16} />}
              </button>

              {isExpanded && (
                <>
                  <div className="meal-ingredients">
                    {meal.requirements.map((item, index) => (
                      <div className="meal-ingredient" key={index}>
                        {item.available
                          ? <CheckCircle2 size={16} />
                          : <Circle size={16} />}

                        <span>
                          {meal.quantities?.[index]
                            ? `${meal.quantities[index]} `
                            : ""}
                          {item.name}
                        </span>

                        {!item.available && <small>Missing</small>}
                        <IngredientOut id={item.ingredientId} name={item.name} />
                      </div>
                    ))}
                  </div>

                  {meal.instructions && (
                    <div className="recipe-instructions">
                      <h4>How to make it</h4>
                      <p>{meal.instructions}</p>
                    </div>
                  )}

                  <MealActions recipe={recipes.find((recipe) => recipe.id === meal.id) ?? meal} />

                  {meal.sourceUrl && (
                    <a
                      className="recipe-source"
                      href={meal.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View original inspiration
                    </a>
                  )}
                </>
              )}

              {!meal.ready && (
                <button
                  className="cafe-secondary-button"
                  disabled={missingToAdd.length === 0}
                  onClick={() =>
                    missingToAdd.forEach((item) =>
                      addGroceryItem(item.name, item.ingredientId)
                    )
                  }
                >
                  <ShoppingBasket size={16} />
                  {missingToAdd.length
                    ? "Add missing groceries"
                    : "Already on grocery list"}
                </button>
              )}
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="cafe-empty">
          No meals match your current filters.
        </div>
      )}
    </div>
  );
}
