
import { useState } from "react";

import {
  Shuffle,
  Utensils,
  Heart,
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Users,
  Save,
  Pencil,
  ShoppingBasket,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useKitchen } from "../context/KitchenContext";
import { useRecipes } from "../context/RecipeContext";

import { mealTemplates } from "../data/mealTemplates";
import { generateMeal } from "../utils/mealGenerator";
import { getRecipeAvailability } from "../utils/recipeAvailability";

import type { GeneratorOptions } from "../utils/mealGenerator";
import type { Recipe } from "../data/recipes";

import "../styles/cafe.css";
import "../styles/kitchen-upgrades.css";
import "../styles/generator.css";

type Mode = "roulette" | "build";

const modes = [
  {
    id: "roulette",
    title: "Fridge Roulette",
    description: "Surprise me, chef.",
    icon: Shuffle,
  },
  {
    id: "build",
    title: "Build Me Something",
    description: "I have a vague craving.",
    icon: Utensils,
  },
  {
    id: "pinterest",
    title: "Pinterest Made Me Do It",
    description: "Another food obsession.",
    icon: Heart,
  },
  {
    id: "manual",
    title: "Fine, I'll Do It Myself",
    description: "Feeling particularly domestic.",
    icon: BookOpen,
  },
] as const;

export default function RecipeGenerator() {
  const navigate = useNavigate();

  const {
    ingredients,
    groceryItems,
    addGroceryItem,
  } = useKitchen();

  const { addRecipe } = useRecipes();

  const [mode, setMode] = useState<Mode>("roulette");

  const [options, setOptions] =
    useState<GeneratorOptions>({
      templateId: "any",
      category: "Any",
      effort: "Any",
      preferredIngredient: "",
      servings: 2,
      onlyInStock: true,
    });

  const [recipe, setRecipe] =
    useState<Omit<Recipe, "id"> | null>(null);

  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const availableCount = ingredients.filter(
    (item) => item.inStock
  ).length;

  const availability = recipe
    ? getRecipeAvailability(
        { ...recipe, id: "preview" },
        ingredients
      )
    : null;

  function updateOptions<K extends keyof GeneratorOptions>(
    key: K,
    value: GeneratorOptions[K]
  ) {
    setOptions((previous) => ({
      ...previous,
      [key]: value,
    }));

    setRecipe(null);
    setError("");
    setSaved(false);
  }

  function handleGenerate() {
    setError("");
    setSaved(false);

    if (
      !Number.isInteger(options.servings) ||
      options.servings < 1 ||
      options.servings > 12
    ) {
      setError("Pick between 1 and 12 hungry creatures.");
      return;
    }

    const result = generateMeal(ingredients, {
      ...options,

      preferredIngredient:
        mode === "roulette"
          ? ""
          : options.preferredIngredient,
    });

    if (!result) {
      setRecipe(null);

      setError(
        "Bestie, the fridge isn't cooperating. Try another meal style, loosen the filters, or allow a few extra groceries."
      );

      return;
    }

    setRecipe(result);
  }

  function saveGeneratedRecipe() {
    if (!recipe || saved) return;

    addRecipe(recipe);
    setSaved(true);
  }

  function editGeneratedRecipe() {
    if (!recipe) return;

    navigate("/menu/manual", {
      state: {
        generatedRecipe: recipe,
      },
    });
  }

  const missingToAdd =
    availability?.missing.filter(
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

  return (
    <div className="cafe-page generator-page">
      <button
        className="kitchen-back-button"
        onClick={() => navigate("/menu")}
      >
        <ArrowLeft size={17} />
        Back to the delicious things
      </button>

      <header className="cafe-header">
        <span className="eyebrow">
          CULINARY WITCHCRAFT
        </span>

        <h2>What the hell are we eating?</h2>

        <p>
          Dinner shouldn't require a board meeting.
        </p>
      </header>

      <div className="generator-options">
        {modes.map(({ id, title, description, icon: Icon }) => (
          <button
            key={id}
            className={`generator-option ${
              mode === id ? "selected" : ""
            }`}
            onClick={() => {
              if (id === "manual") {
                navigate("/menu/manual");
                return;
              }

              if (id === "pinterest") {
                navigate("/inspiration");
                return;
              }

              setMode(id);
              setRecipe(null);
              setError("");
              setSaved(false);
            }}
          >
            <div className="generator-option-icon">
              <Icon size={24} strokeWidth={1.5} />
            </div>

            <div>
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
          </button>
        ))}
      </div>

      <form
        className="cafe-card generator-form"
        onSubmit={(event) => {
          event.preventDefault();
          handleGenerate();
        }}
      >
        <div className="quick-food-banner">
          <Utensils size={28} />

          <div>
            <h3>{availableCount} things in the stash</h3>

            <p>
              Surely we can turn this situation into dinner.
            </p>
          </div>
        </div>

        {mode === "build" && (
          <label className="kitchen-field">
            What's living rent-free in your head?

            <input
              list="generator-ingredients"
              placeholder="Salmon, gnocchi, mushrooms..."
              value={options.preferredIngredient}
              onChange={(event) =>
                updateOptions(
                  "preferredIngredient",
                  event.target.value
                )
              }
            />

            <datalist id="generator-ingredients">
              {ingredients
                .slice()
                .sort((a, b) =>
                  a.name.localeCompare(b.name)
                )
                .map((item) => (
                  <option
                    key={item.id}
                    value={item.name}
                  />
                ))}
            </datalist>

            <small>
              Pick one ingredient and we'll build around it.
            </small>
          </label>
        )}

        <label className="kitchen-field">
          What's the vibe?

          <select
            value={options.templateId}
            onChange={(event) =>
              updateOptions(
                "templateId",
                event.target.value
              )
            }
          >
            <option value="any">
              Surprise me, I'm indecisive
            </option>

            {mealTemplates.map((template) => (
              <option
                key={template.id}
                value={template.id}
              >
                {template.name}
              </option>
            ))}
          </select>
        </label>

        <div className="kitchen-form-grid">
          <label className="kitchen-field">
            What kind of meal?

            <select
              value={options.category}
              onChange={(event) =>
                updateOptions(
                  "category",
                  event.target.value as
                    GeneratorOptions["category"]
                )
              }
            >
              <option value="Any">Whatever</option>
              <option>Breakfast</option>
              <option>Lunch</option>
              <option>Dinner</option>
            </select>
          </label>

          <label className="kitchen-field">
            Hungry creatures

            <input
              type="number"
              min={1}
              max={12}
              required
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

        <label className="kitchen-field">
          How much effort are we giving today?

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

        <label className="generator-stock-option">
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

            <p>
              Only use ingredients already in the stash.
            </p>
          </div>
        </label>

        {error && (
          <p className="kitchen-error">{error}</p>
        )}

        <button
          type="submit"
          className="primary-button generator-submit"
        >
          <Shuffle size={20} />
          Do the thinking for me
        </button>
      </form>

      {recipe && availability && (
        <article className="cafe-card generated-meal">
          <span className="eyebrow">
            THE FRIDGE GODS HAVE SPOKEN
          </span>

          <h3>{recipe.name}</h3>

          <p className="meal-description">
            {recipe.description}
          </p>

          <div className="cooking-details">
            <span>
              <Clock size={16} />
              {recipe.cookingTime} min
            </span>

            <span>
              <Users size={16} />
              {recipe.servings} servings
            </span>

            <span>{recipe.effort}</span>
          </div>

          <div className="cafe-progress">
            <div
              style={{
                width: `${availability.percentage}%`,
              }}
            />
          </div>

          <div
            className={`meal-status ${
              availability.ready ? "ready" : "missing"
            }`}
          >
            {availability.ready
              ? "Look at you having your life together."
              : `${availability.missing.length} things missing. Rude.`}
          </div>

          <h4>Shit you'll need</h4>

          <div className="meal-ingredients">
            {availability.requirements.map(
              (item, index) => (
                <div
                  className="generated-ingredient"
                  key={index}
                >
                  {item.available ? (
                    <CheckCircle2
                      size={18}
                      className="stock-yes"
                    />
                  ) : (
                    <Circle
                      size={18}
                      className="stock-no"
                    />
                  )}

                  <span>{item.name}</span>

                  <small>
                    {recipe.quantities?.[index]}
                  </small>
                </div>
              )
            )}
          </div>

          <div className="recipe-instructions">
            <h4>How not to fuck it up</h4>

            <p>{recipe.instructions}</p>
          </div>

          {!availability.ready && (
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

              {missingToAdd.length
                ? "Put that shit on the list"
                : "Already on the list, bestie"}
            </button>
          )}

          <div className="generated-actions">
            <button
              className="cafe-secondary-button"
              onClick={handleGenerate}
            >
              <Shuffle size={17} />
              Nah, try again
            </button>

            <button
              className="cafe-secondary-button"
              onClick={editGeneratedRecipe}
              disabled={saved}
            >
              <Pencil size={17} />
              A little tweaking
            </button>

            <button
              className="primary-button"
              disabled={saved}
              onClick={saveGeneratedRecipe}
            >
              <Save size={17} />

              {saved
                ? "Saved, chef!"
                : "That's a keeper"}
            </button>
          </div>

          {saved && (
            <div className="generator-success">
              <CheckCircle2 size={20} />

              <div>
                <strong>
                  Look at us collecting recipes.
                </strong>

                <p>
                  Your creation is now in the café menu.
                </p>
              </div>

              <button
                className="cafe-secondary-button"
                onClick={() => navigate("/menu")}
              >
                View menu
              </button>
            </div>
          )}
        </article>
      )}
    </div>
  );
}
