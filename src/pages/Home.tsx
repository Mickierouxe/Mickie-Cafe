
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

import { generateMeal } from "../utils/mealGenerator";
import { getRecipeAvailability } from "../utils/recipeAvailability";

import type {
  GeneratorOptions,
} from "../utils/mealGenerator";

import type { Recipe } from "../data/recipes";
import MealPreferences from "../components/MealPreferences";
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
      "Culinary survival skills for the occasionally domestic.",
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

const mealTypes = [
  {
    value: "Breakfast",
    label: "Breakfast",
    icon: Coffee,
  },
  {
    value: "Lunch",
    label: "Lunch",
    icon: Sandwich,
  },
  {
    value: "Dinner",
    label: "Dinner",
    icon: CookingPot,
  },
  {
    value: "Any",
    label: "Surprise me",
    icon: Shuffle,
  },
] as const;

const greetings = [
  "The chef is emotionally unavailable, but the food is pretty good.",
  "We have food at home. Unfortunately.",
  "Welcome to our occasionally domestic era.",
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

  const [showAdvanced, setShowAdvanced] =
    useState(false);

  const [expandedRecipe, setExpandedRecipe] =
    useState<string | null>(null);

const [options, setOptions] =
  useState<GeneratorOptions>({
    templateId: "any",
    category: "Any",
    effort: "Any",
    preferredIngredient: "",
    servings: 2,
    onlyInStock: true,
    vibe: "any",
    source: "any",
  });

  const [generated, setGenerated] =
    useState<Omit<Recipe, "id"> | null>(null);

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

  const specials = [...readyMeals]
    .sort(
      (a, b) =>
        Number(Boolean(b.recipe.favorite)) -
        Number(Boolean(a.recipe.favorite))
    )
    .slice(0, 4);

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
        {
          ...generated,
          id: "home-preview",
        },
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

const result = generateMeal(
  ingredients,
  options,
  recipes
);

    if (!result) {
      setGenerated(null);

      setError(
        "The fridge gods are not cooperating. Try another meal type or allow a few missing ingredients."
      );

      return;
    }

    setGenerated(result);
  }

  function saveGenerated() {
    if (!generated || saved) return;

    addRecipe(generated);
    setSaved(true);
  }

  function editGenerated() {
    if (!generated) return;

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
            EST. 2026 · QUESTIONABLY DOMESTIC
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

      <section className="home-roulette">

        <div className="roulette-heading">
          <div>
            <span className="eyebrow">
              CULINARY WITCHCRAFT
            </span>

            <h2>What the hell are we eating?</h2>

            <p>
              Because staring into the fridge isn't a meal plan.
            </p>
          </div>

          <div className="roulette-heading-icon">
            <Shuffle
              size={38}
              strokeWidth={1.3}
            />
          </div>
        </div>

        <div className="home-meal-types">
          {mealTypes.map(
            ({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                className={`home-meal-type ${
                  options.category === value
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  updateOptions("category", value)
                }
              >
                <Icon size={26} strokeWidth={1.5} />
                <span>{label}</span>
              </button>
            )
          )}
        </div>

        <MealPreferences
        vibe={options.vibe ?? "any"}
        source={options.source ?? "any"}
        onVibeChange={(value) =>
          updateOptions("vibe", value)
        }
        onSourceChange={(value) =>
        updateOptions("source", value)
        }
/>
        <div className="roulette-controls">

          <label className="kitchen-field">
            How much emotional labor?

            <select
              value={options.effort}
              onChange={(event) =>
                updateOptions(
                  "effort",
                  event.target.value as
                    GeneratorOptions["effort"]
                )
              }
            >
              <option value="Any">
                Whatever tastes good
              </option>

              <option value="No thinking">
                Barely functioning
              </option>

              <option value="Stupid easy">
                Minimal dishes or I'm out
              </option>

              <option value="A little effort">
                I can be a little domestic
              </option>
            </select>
          </label>

          <label className="kitchen-field">
            Hungry creatures

            <input
              type="number"
              min={1}
              max={12}
              value={options.servings}
              onChange={(event) =>
                updateOptions(
                  "servings",
                  Number(event.target.value)
                )
              }
            />
          </label>

        </div>

        <button
          type="button"
          className="roulette-advanced-toggle"
          onClick={() =>
            setShowAdvanced((previous) => !previous)
          }
        >
          {showAdvanced ? (
            <ChevronUp size={17} />
          ) : (
            <ChevronDown size={17} />
          )}

          I have a specific craving
        </button>

        {showAdvanced && (
          <div className="roulette-advanced">
            <label className="kitchen-field">
              What ingredient are we obsessed with?

              <input
                list="home-ingredient-options"
                placeholder="Gnocchi, salmon, mushrooms..."
                value={options.preferredIngredient}
                onChange={(event) =>
                  updateOptions(
                    "preferredIngredient",
                    event.target.value
                  )
                }
              />

              <datalist id="home-ingredient-options">
                {ingredients.map((item) => (
                  <option
                    key={item.id}
                    value={item.name}
                  />
                ))}
              </datalist>
            </label>
          </div>
        )}

        <label className="roulette-stock-toggle">
          <input
            type="checkbox"
            checked={options.onlyInStock}
            onChange={(event) =>
              updateOptions(
                "onlyInStock",
                event.target.checked
              )
            }
          />

          <div>
            <strong>
              We are NOT going to the store.
            </strong>

            <small>
              Only use things already in the stash.
            </small>
          </div>
        </label>

        {error && (
          <div className="roulette-error">
            {error}
          </div>
        )}

        <button
          type="button"
          className="roulette-generate-button"
          onClick={handleGenerate}
        >
          <Shuffle size={20} />

          {generated
            ? "Nah, give me something else"
            : "Do the thinking for me"}
        </button>

        <Link
          to="/menu/new"
          className="roulette-full-link"
        >
          More ways to make delicious shit
          <ArrowUpRight size={14} />
        </Link>

      </section>

      {/* GENERATED MEAL */}

      {generated && generatedAvailability && (
        <section className="home-generated">

          <span className="eyebrow">
            THE FRIDGE GODS HAVE SPOKEN
          </span>

          <h2>{generated.name}</h2>

          <p className="home-generated-description">
            {generated.description}
          </p>

          <div className="home-meal-meta">
            <span>
              <Clock size={16} />
              {generated.cookingTime} min
            </span>

            <span>
              <Users size={16} />
              {generated.servings} servings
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
            {generatedAvailability.ready
              ? "Look at you having your life together."
              : `${generatedAvailability.missing.length} things missing. Rude.`}
          </p>

          <div className="home-recipe-details">

            <div>
              <h3>Shit you'll need</h3>

              {generatedAvailability.requirements.map(
                (item, index) => (
                  <div
                    className="home-recipe-ingredient"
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
                  </div>
                )
              )}
            </div>

            <div>
              <h3>How not to fuck it up</h3>

              <p className="home-instructions">
                {generated.instructions}
              </p>
            </div>

          </div>

          {!generatedAvailability.ready && (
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
              disabled={saved}
              onClick={saveGenerated}
            >
              {saved ? (
                <Check size={17} />
              ) : (
                <Save size={17} />
              )}

              {saved
                ? "Saved, chef!"
                : "That's a keeper"}
            </button>

          </div>

        </section>
      )}

      {/* TODAY'S SPECIALS */}

      <section className="home-section">

        <div className="home-section-heading">
          <div>
            <span className="eyebrow">
              STRAIGHT FROM THE STASH
            </span>

            <h2>Today's delicious possibilities</h2>

            <p>
              Things you can make without buying more shit.
            </p>
          </div>

          <Link
            to="/menu"
            className="home-text-link"
          >
            Full menu
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {specials.length > 0 ? (
          <div className="home-specials-grid">

            {specials.map(({ recipe, availability }) => (
              <article
                key={recipe.id}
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
                    <span>{recipe.category}</span>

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
                    Everything's in the stash
                  </p>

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
                        expandedRecipe === recipe.id
                          ? null
                          : recipe.id
                      )
                    }
                  >
                    {expandedRecipe === recipe.id
                      ? "Hide the details"
                      : "Ooh, what's in that?"}

                    {expandedRecipe === recipe.id ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>

                  {expandedRecipe === recipe.id && (
                    <div className="home-special-expanded">

                      {availability.requirements.map(
                        (item, index) => (
                          <div
                            key={index}
                            className="home-recipe-ingredient"
                          >
                            <Check size={14} />

                            <span>{item.name}</span>

                            <small>
                              {recipe.quantities?.[index]}
                            </small>
                          </div>
                        )
                      )}

                      {recipe.instructions && (
                        <p className="home-instructions">
                          {recipe.instructions}
                        </p>
                      )}

                      <Link
                        to={`/menu/${recipe.id}/edit`}
                        className="home-text-link"
                      >
                        Open recipe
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
              No saved meals are fully in stock right now.
              Check your inventory or try Fridge Roulette.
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
