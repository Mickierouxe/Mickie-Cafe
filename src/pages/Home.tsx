
import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Refrigerator,
  ShoppingBasket,
  BookOpen,
  CalendarDays,
  Zap,
  CookingPot,
  ArrowUpRight,
  Coffee,
  Sandwich,
  Shuffle,
  Search,
  Check,
  Plus,
  X,
  Clock,
  Users,
  Heart,
  Sparkles,
  Save,
  Pencil,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { useKitchen } from "../context/KitchenContext";
import { useRecipes } from "../context/RecipeContext";

import { chooseMeal, defaultGeneratorOptions, getMealPool, type MealSuggestion } from "../utils/mealGenerator";
import MealSwap from "../components/MealSwap";
import MealSides from "../components/MealSides";
import MealActions from "../components/MealActions";
import IngredientOut from "../components/IngredientOut";
import { useWeeklyKitchen } from "../context/WeeklyKitchenContext";
import { recipeSnapshot, todayPossibilities } from "../utils/weeklyKitchen";
import { getRecipeAvailability } from "../utils/recipeAvailability";

import type {
  GeneratorOptions,
} from "../utils/mealGenerator";

import RouletteForm from "../components/RouletteForm";
import "../styles/cafe.css";
import "../styles/kitchen-upgrades.css";
import "../styles/home.css";

const sections = [
  {
    title: "The Food Stash",
    description:
      "Things we bought with extremely good intentions.",
    path: "/inventory",
    icon: Refrigerator,
  },
  {
    title: "Shit We Need",
    description:
      "Things we're definitely not forgetting this time.",
    path: "/groceries",
    icon: ShoppingBasket,
  },
  {
    title: "What's Cookin'?",
    description:
      "Our collection of delicious little masterpieces.",
    path: "/menu",
    icon: BookOpen,
  },
  {
    title: "This Week's Obsessions",
    description:
      "Foods we're making our entire personality this week.",
    path: "/rotation",
    icon: CalendarDays,
  },
  {
    title: "Bare Minimum Meals",
    description:
      "For when the brain has officially clocked out.",
    path: "/quick-foods",
    icon: Zap,
  },
  {
    title: "How Not to Burn Shit",
    description:
      "Spells for people who own exactly one good pan.",
    path: "/cooking-guide",
    icon: CookingPot,
  },
  {
    title: "Pinterest Made Me Do It",
    description:
      "Another day, another food obsession.",
    path: "/inspiration",
    icon: Sparkles,
  },
];

const greetings = [
  "The chef is emotionally unavailable, but the food is pretty good.",
  "We have food at home. Unfortunately.",
  "The kitchen coven is in session.",
  "Serving good food and questionable decisions.",
  "Let's turn these groceries into something other than compost.",
];

export default function Home() {
  const navigate = useNavigate();

  const {
    ingredients,
    groceryItems,
    toggleIngredient,
    addGroceryItem,
  } = useKitchen();

  const {
    recipes,
    addRecipe,
  } = useRecipes();

  // HOMEPAGE STATE

  const [greeting] = useState(
    () =>
      greetings[
        Math.floor(Math.random() * greetings.length)
      ]
  );

  const [search, setSearch] = useState("");

  const [expandedRecipe, setExpandedRecipe] =
    useState<string | null>(null);

  const [options, setOptions] =
    useState(defaultGeneratorOptions);

  const [suggestion, setGenerated] = useState<MealSuggestion | null>(null);
  const generated = suggestion?.recipe;
  const { meals: weeklyMeals } = useWeeklyKitchen();
  const pool = getMealPool(ingredients, options, recipes, weeklyMeals);
  const plannedMeal = weeklyMeals.find((meal) => meal.id === suggestion?.plannedMealId);

  const [saved, setSaved] = useState(false);

  const [error, setError] = useState("");

  // LIVE KITCHEN STATISTICS

  const inStockCount = ingredients.filter(
    (item) => item.inStock
  ).length;

  const groceryCount = groceryItems.filter(
    (item) => !item.checked
  ).length;

  const menu = recipes.map((recipe) => ({
    recipe,
    availability: getRecipeAvailability(
      recipe,
      ingredients
    ),
  }));

  const readyMeals = menu.filter(
    (item) => item.availability.ready
  );

  const specials = todayPossibilities(weeklyMeals, recipes, ingredients);
  const showingWeeklyMenu = specials.some(({ plan }) => Boolean(plan));
  const hasUnfinishedPlans = weeklyMeals.some((meal) => !meal.completionId);

  // QUICK INVENTORY SEARCH

  const query = search.trim().toLowerCase();

  const searchResults = query
    ? ingredients
        .filter((item) =>
          item.name.toLowerCase().includes(query)
        )
        .sort((a, b) =>
          a.name.localeCompare(b.name)
        )
        .slice(0, 8)
    : [];

  // GENERATED RECIPE AVAILABILITY

  const generatedAvailability = generated
    ? getRecipeAvailability(
        generated,
        ingredients
      )
    : null;

  const missingToAdd =
    generatedAvailability?.missing.filter(
      (item) =>
        !groceryItems.some(
          (grocery) =>
            (
              item.ingredientId &&
              grocery.ingredientId === item.ingredientId
            ) ||
            grocery.name.toLowerCase() ===
              item.name.toLowerCase()
        )
    ) ?? [];

  function updateOptions<
    K extends keyof GeneratorOptions
  >(
    key: K,
    value: GeneratorOptions[K]
  ) {
    setOptions((previous) => ({
      ...previous,
      [key]: value,
    }));

    setGenerated(null);
    setSaved(false);
    setError("");
  }

  // GENERATE A MEAL

  function handleGenerate() {
    setError("");
    setSaved(false);

    if (
      !Number.isInteger(options.servings) ||
      options.servings < 1 ||
      options.servings > 12
    ) {
      setError(
        "Pick between 1 and 12 hungry creatures."
      );
      return;
    }


    const result = chooseMeal(pool.candidates);
    setGenerated(result);
    if (!result) setError(pool.error);
  }

  function saveGenerated() {
    if (!generated || saved || suggestion?.savedId) return;

    addRecipe(generated);
    setSaved(true);
  }

  function editGenerated() {
    if (!generated) return;
    if (suggestion?.savedId) {
      navigate("/menu/" + suggestion.savedId + "/edit");
      return;
    }

    navigate("/menu/manual", {
      state: {
        generatedRecipe: generated,
      },
    });
  }

  return (
    <div className="home-page cafe-home">

      {/* WELCOME BANNER */}

      <section className="home-hero">
        <div className="home-hero-content">
          <span className="eyebrow">
            THE KITCHEN COVEN
          </span>

          <h2>The Mickie Café</h2>

          <p>{greeting}</p>
        </div>

        <div className="home-hero-icon">
          <Coffee
            size={100}
            strokeWidth={0.8}
          />
        </div>
      </section>

      {/* LIVE STATISTICS */}

      <section className="home-stats">

        <Link
          to="/inventory"
          className="home-stat"
        >
          <Refrigerator size={24} />

          <div>
            <strong>{inStockCount}</strong>
            <span>Things in the stash</span>
          </div>

          <ArrowUpRight
            className="home-stat-arrow"
            size={16}
          />
        </Link>

        <Link
          to="/menu"
          className="home-stat"
        >
          <CookingPot size={24} />

          <div>
            <strong>{readyMeals.length}</strong>
            <span>Meals ready to go</span>
          </div>

          <ArrowUpRight
            className="home-stat-arrow"
            size={16}
          />
        </Link>

        <Link
          to="/groceries"
          className="home-stat"
        >
          <ShoppingBasket size={24} />

          <div>
            <strong>{groceryCount}</strong>
            <span>Shit we need</span>
          </div>

          <ArrowUpRight
            className="home-stat-arrow"
            size={16}
          />
        </Link>

      </section>

      {/* QUICK INVENTORY SEARCH */}

      <section className="home-inventory-search">

        <div className="home-section-heading">
          <div>
            <h3>Do we even have that?</h3>

            <p>
              Check the stash without leaving the homepage.
            </p>
          </div>

          <Link
            to="/inventory"
            className="home-text-link"
          >
            Full inventory
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="home-search-input">
          <Search size={19} />

          <input
            value={search}
            placeholder="Where the hell are the bananas?"
            aria-label="Search kitchen inventory"
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch("")}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {query && (
          <div className="home-search-results">

            {searchResults.map((item) => {
              const onGroceryList =
                groceryItems.some(
                  (grocery) =>
                    grocery.ingredientId === item.id ||
                    grocery.name.toLowerCase() ===
                      item.name.toLowerCase()
                );

              return (
                <div
                  className="home-search-result"
                  key={item.id}
                >
                  <label>
                    <input
                      type="checkbox"
                      checked={item.inStock}
                      onChange={() =>
                        toggleIngredient(item.id)
                      }
                    />

                    <div>
                      <strong>{item.name}</strong>

                      <small>
                        {item.inStock
                          ? "We have the goods"
                          : "Gone. Devastating."}
                      </small>
                    </div>
                  </label>

                  <IngredientOut id={item.id} name={item.name} />
                  {!item.inStock && (
                    <button
                      className="home-icon-button"
                      disabled={onGroceryList}
                      aria-label={`Add ${item.name} to groceries`}
                      onClick={() =>
                        addGroceryItem(
                          item.name,
                          item.id
                        )
                      }
                    >
                      {onGroceryList ? (
                        <Check size={18} />
                      ) : (
                        <ShoppingBasket size={18} />
                      )}
                    </button>
                  )}
                </div>
              );
            })}

            {searchResults.length === 0 && (
              <div className="home-search-empty">
                <p>It's giving nonexistent.</p>

                <Link to="/inventory">
                  <Plus size={16} />
                  Manage the food stash
                </Link>
              </div>
            )}

          </div>
        )}

      </section>

      {/* FRIDGE ROULETTE */}

      <RouletteForm
        options={options}
        update={updateOptions}
        ingredients={ingredients}
        count={pool.candidates.length}
        error={error}
        onRoll={handleGenerate}
        rolled={Boolean(generated)}
        footer={<>
          <Link to="/menu/new">Open full recipe builder <ArrowUpRight size={14} /></Link>
          <Link to="/weekly?view=discover">Build Our Grocery List</Link>
        </>}
      />

      {/* GENERATED MEAL */}

      {generated && generatedAvailability && (
        <section className="home-generated roulette-result">

          <span className="eyebrow">
            THE FRIDGE GODS HAVE SPOKEN
          </span>

          <h2>{generated.name}</h2>
          {plannedMeal && <p className="meal-description">On this week’s menu</p>}
          {generated.foodStyle && <p className="meal-description">{generated.section}</p>}
          {generated.sourceUrl && /^https?:\/\//i.test(generated.sourceUrl) && (
            <a className="cafe-secondary-button" href={generated.sourceUrl} target="_blank" rel="noreferrer">Open original recipe</a>
          )}
          {suggestion?.notices.map((notice) => <p key={notice}>{notice}</p>)}

          <p className="home-generated-description">
            {generated.description}
          </p>

          <div className="home-meal-meta">
            <span>
              <Clock size={16} />
              {generated.cookingTime === undefined ? "Time varies" : generated.cookingTime + " min"}
            </span>

            <span>
              <Users size={16} />
              {generated.servings === undefined ? "Servings vary" : generated.servings + " servings"}
            </span>

            <span>
              <Zap size={16} />
              {generated.effort}
            </span>
          </div>

          <div className="home-progress">
            <div
              style={{
                width:
                  `${generatedAvailability.percentage}%`,
              }}
            />
          </div>

          <p className="home-availability">
            {!generatedAvailability.total ? "Ingredient list unavailable. Check the source before cooking." : generatedAvailability.ready
              ? "Look at you having your life together."
              : `${generatedAvailability.missing.length} things missing. Rude.`}
          </p>

          <div className="home-recipe-details">

            <div>
              <h3>Shit you'll need</h3>

              {generatedAvailability.requirements.map(
                (item, index) => (
                  <div
                    className="home-recipe-ingredient home-generated-ingredient"
                    key={index}
                  >
                    <span
                      className={`ingredient-status-dot ${
                        item.available ? "available" : ""
                      }`}
                    />

                    <span>{item.name}</span>

                    <small>
                      {generated.quantities?.[index]}
                    </small>
                      <IngredientOut id={item.ingredientId} name={item.name} />
                    {suggestion && !saved && (
                      <MealSwap suggestion={suggestion} index={index} inventory={ingredients} options={options} onSwap={setGenerated} />
                    )}
                  </div>
                )
              )}
            </div>

            {(!generated.foodStyle || generated.instructions) && <div>
              <h3>How not to fuck it up</h3>

              <p className="home-instructions">
                {generated.instructions || "No instructions have been saved for this recipe yet."}
              </p>
            </div>}

          </div>

          {!generatedAvailability.ready && generatedAvailability.total > 0 && (
            <button
              className="cafe-secondary-button"
              disabled={missingToAdd.length === 0}
              onClick={() =>
                missingToAdd.forEach((item) =>
                  addGroceryItem(
                    item.name,
                    item.ingredientId
                  )
                )
              }
            >
              <ShoppingBasket size={17} />

              {missingToAdd.length > 0
                ? "Put that shit on the list"
                : "Already on the list, bestie"}
            </button>
          )}

          <MealSides sides={suggestion?.sides ?? []} />
          <MealActions
            key={(suggestion?.plannedMealId ?? suggestion?.savedId ?? generated.name)}
            recipe={plannedMeal?.recipe ?? recipeSnapshot(generated, suggestion?.savedId)}
            sides={suggestion?.sides}
            plan={plannedMeal}
            offerPlanning={!plannedMeal}
          />

          <div className="home-generated-actions">

            <button
              className="cafe-secondary-button"
              onClick={handleGenerate}
            >
              <Shuffle size={17} />
              Try again
            </button>

            <button
              className="cafe-secondary-button"
              disabled={saved}
              onClick={editGenerated}
            >
              <Pencil size={17} />
              A little tweaking
            </button>

            <button
              className="primary-button"
              disabled={saved || Boolean(suggestion?.savedId)}
              onClick={saveGenerated}
            >
              {saved ? (
                <Check size={17} />
              ) : (
                <Save size={17} />
              )}

              {suggestion?.savedId ? "Already on the menu" : saved ? "Saved, chef!" : "That's a keeper"}
            </button>

          </div>

        </section>
      )}

      {/* TODAY'S SPECIALS */}

      <section className="home-section">

        <div className="home-section-heading">
          <div>
            <span className="eyebrow">
              {showingWeeklyMenu ? "ON THE WEEKLY MENU" : "STRAIGHT FROM THE STASH"}
            </span>

            <h2>Today's delicious possibilities</h2>

            <p>
              {showingWeeklyMenu
                ? "You already planned it. The ingredients are here. This is your sign."
                : hasUnfinishedPlans
                  ? "Nothing on the weekly menu is fully in stock yet. These are ready from the stash."
                  : "Stash picks until you have a weekly menu meal ready to cook."}
            </p>
          </div>

          <Link
            to="/weekly?view=menu"
            className="home-text-link"
          >
            Weekly menu
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {specials.length > 0 ? (
          <div className="home-specials-grid">

            {specials.map(({ key, recipe, plan, ingredients: requirements }) => (
              <article
                key={key}
                className="home-special-card"
              >
                {recipe.imageUrl ? (
                  <img
                    className="home-special-image"
                    src={recipe.imageUrl}
                    alt={recipe.name}
                    loading="lazy"
                  />
                ) : (
                  <div className="home-special-placeholder">
                    {recipe.category === "Breakfast" ? (
                      <Coffee size={44} strokeWidth={1} />
                    ) : recipe.category === "Lunch" ? (
                      <Sandwich size={44} strokeWidth={1} />
                    ) : (
                      <CookingPot size={44} strokeWidth={1} />
                    )}
                  </div>
                )}

                <div className="home-special-content">

                  <div className="home-special-top">
                    <span>{plan?.category ?? recipe.category}</span>

                    {recipe.favorite && (
                      <Heart
                        size={16}
                        fill="currentColor"
                      />
                    )}
                  </div>

                  <h3>{recipe.name}</h3>

                  <p className="home-special-ready">
                    <Check size={15} />
                    {plan ? "Planned and ready" : "Everything’s in the stash"}
                  </p>

                  {plan && <small className="home-special-time"><Users size={14} />{plan.servings} servings</small>}
                  {plan && plan.sides.length > 0 && <p>With {plan.sides.map((side) => side.name).join(" and ")}</p>}
                  {recipe.cookingTime !== undefined && (
                    <small className="home-special-time">
                      <Clock size={14} />
                      {recipe.cookingTime} minutes
                    </small>
                  )}

                  <button
                    className="home-special-toggle"
                    onClick={() =>
                      setExpandedRecipe(
                        expandedRecipe === key
                          ? null
                          : key
                      )
                    }
                  >
                    {expandedRecipe === key
                      ? "Hide the details"
                      : "Ooh, what's in that?"}

                    {expandedRecipe === key ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>

                  {expandedRecipe === key && (
                    <div className="home-special-expanded">

                      {requirements.map(
                        (item, index) => (
                          <div
                            key={index}
                            className="home-recipe-ingredient"
                          >
                            <Check size={14} />

                            <span>{item.name}</span>

                            <small>
                              {item.quantity}
                            </small>
                            <IngredientOut id={item.ingredientId} name={item.name} />
                          </div>
                        )
                      )}

                      {recipe.instructions && (
                        <p className="home-instructions">
                          {recipe.instructions}
                        </p>
                      )}

                      {plan && <MealSides sides={plan.sides} />}
                      <MealActions recipe={recipe} plan={plan} offerPlanning={!plan} />

                      <Link
                        to={plan ? "/weekly?view=menu" : `/menu/${recipe.id}/edit`}
                        className="home-text-link"
                      >
                        {plan ? "Open weekly menu" : "Open recipe"}
                        <ArrowUpRight size={15} />
                      </Link>

                    </div>
                  )}

                </div>
              </article>
            ))}

          </div>
        ) : (
          <div className="home-empty-specials">
            <CookingPot
              size={40}
              strokeWidth={1.2}
            />

            <h3>Three sauces and a dream.</h3>

            <p>
              No planned or saved meals are fully in stock right now. Check the stash or pick something to restock.
            </p>

            <Link
              to="/inventory"
              className="cafe-secondary-button"
            >
              Investigate the fridge
            </Link>
          </div>
        )}

      </section>

      {/* OTHER KITCHEN FEATURES */}

      <section className="home-section">

        <div className="home-section-heading">
          <div>
            <h2>Other questionable activities</h2>

            <p>
              Everything else in our little café.
            </p>
          </div>
        </div>

        <div className="home-shortcuts-grid">
          {sections.map(
            ({ title, description, path, icon: Icon }) => (
              <Link
                to={path}
                className="home-shortcut"
                key={path}
              >
                <div className="home-shortcut-icon">
                  <Icon
                    size={24}
                    strokeWidth={1.5}
                  />
                </div>

                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>

                <ArrowUpRight
                  className="home-shortcut-arrow"
                  size={17}
                />
              </Link>
            )
          )}
        </div>

      </section>

      <footer className="home-footer">
        <Coffee size={19} strokeWidth={1.5} />

        <p>
          Made with love, hunger, and a concerning amount of indecision.
        </p>
      </footer>

    </div>
  );
}
