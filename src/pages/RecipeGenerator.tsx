
import { useState } from "react";

import {
  Shuffle,
  Utensils,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Users,
  Save,
  Pencil,
  ShoppingBasket,
} from "lucide-react";

import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { useKitchen } from "../context/KitchenContext";
import { useRecipes } from "../context/RecipeContext";

import RouletteForm from "../components/RouletteForm";
import { chooseMeal, defaultGeneratorOptions, getMealPool, type MealSuggestion, allTemplates } from "../utils/mealGenerator";
import MealSwap from "../components/MealSwap";
import MealSides from "../components/MealSides";
import MealActions from "../components/MealActions";
import IngredientOut from "../components/IngredientOut";
import { useWeeklyKitchen } from "../context/WeeklyKitchenContext";
import { recipeSnapshot } from "../utils/weeklyKitchen";
import { getRecipeAvailability } from "../utils/recipeAvailability";

import type { GeneratorOptions } from "../utils/mealGenerator";

import "../styles/cafe.css";
import "../styles/kitchen-upgrades.css";
import "../styles/generator.css";

type Mode = "roulette" | "build";

const modes = [
  {
    id: "roulette",
    title: "Fridge Roulette",
    icon: Shuffle,
  },
  {
    id: "build",
    title: "Build Me Something",
    icon: Utensils,
  },
] as const;

export default function RecipeGenerator() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const {
    ingredients,
    groceryItems,
    addGroceryItem,
  } = useKitchen();

  const { recipes, addRecipe } = useRecipes();

  const [mode, setMode] = useState<Mode>("roulette");

  const [options, setOptions] =
    useState<GeneratorOptions>(() => ({
      ...defaultGeneratorOptions(),
      ...(searchParams.get("source") === "links" ? { source: "links", category: "Any" } : {}),
    }));

  const [suggestion, setRecipe] = useState<MealSuggestion | null>(null);
  const recipe = suggestion?.recipe;
  const { meals: weeklyMeals } = useWeeklyKitchen();
  const pool = getMealPool(ingredients, options, recipes, weeklyMeals);
  const plannedMeal = weeklyMeals.find((meal) => meal.id === suggestion?.plannedMealId);

  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const availability = recipe
    ? getRecipeAvailability(
        recipe,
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
      ...(key === "category" || key === "source" || key === "foodStyle" ? { templateId: "any" } : {}),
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


    const result = chooseMeal(pool.candidates);
    setRecipe(result);
    if (!result) setError(pool.error);
  }

  function saveGeneratedRecipe() {
    if (!recipe || saved || suggestion?.savedId) return;

    addRecipe(recipe);
    setSaved(true);
  }

  function editGeneratedRecipe() {
    if (!recipe) return;
    if (suggestion?.savedId) {
      navigate("/menu/" + suggestion.savedId + "/edit");
      return;
    }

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

      <div className="generator-options" aria-label="Generator mode">
        {modes.map(({ id, title, icon: Icon }) => (
          <button key={id} type="button" className="generator-option" aria-pressed={mode === id} onClick={() => {
            if (mode === id) return;
            setMode(id);
            updateOptions("templateId", "any");
          }}>
            <Icon size={18} aria-hidden="true" />
            {title}
          </button>
        ))}
      </div>

      <RouletteForm
        key={mode}
        options={options}
        update={updateOptions}
        ingredients={ingredients}
        count={pool.candidates.length}
        error={error}
        onRoll={handleGenerate}
        rolled={Boolean(recipe)}
        showFilters={mode === "build" || searchParams.get("source") === "links"}
        extraFilters={mode === "build" && !options.foodStyle && options.source !== "saved" && options.source !== "links" && (
          <label className="kitchen-field">
            Meal style
            <select value={options.templateId} onChange={(event) => updateOptions("templateId", event.target.value)}>
              <option value="any">Any style</option>
              {allTemplates.filter((template) => options.category === "Any" || template.category === options.category).map((template) => (
                <option key={template.id} value={template.id}>{template.name}</option>
              ))}
            </select>
          </label>
        )}
        footer={<>
          <Link to="/weekly?view=discover">Build Our Grocery List</Link>
          <Link to="/inspiration">Pinterest Made Me Do It</Link>
          <Link to="/menu/manual">Write a recipe</Link>
        </>}
      />

      {recipe && availability && (
        <article className="cafe-card generated-meal roulette-result">
          <span className="eyebrow">
            THE FRIDGE GODS HAVE SPOKEN
          </span>

          <h3>{recipe.name}</h3>
          {plannedMeal && <p className="meal-description">On this week’s menu</p>}
          {recipe.foodStyle && <p className="meal-description">{recipe.section}</p>}
          {recipe.sourceUrl && /^https?:\/\//i.test(recipe.sourceUrl) && (
            <a className="cafe-secondary-button" href={recipe.sourceUrl} target="_blank" rel="noreferrer">Open original recipe</a>
          )}
          {suggestion?.notices.map((notice) => <p key={notice}>{notice}</p>)}

          <p className="meal-description">
            {recipe.description}
          </p>

          <div className="cooking-details">
            <span>
              <Clock size={16} />
              {recipe.cookingTime === undefined ? "Time varies" : recipe.cookingTime + " min"}
            </span>

            <span>
              <Users size={16} />
              {recipe.servings === undefined ? "Servings vary" : recipe.servings + " servings"}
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
            {!availability.total ? "Ingredient list unavailable. Check the source before cooking." : availability.ready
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
                      <IngredientOut id={item.ingredientId} name={item.name} />
                  {suggestion && !saved && (
                    <MealSwap suggestion={suggestion} index={index} inventory={ingredients} options={options} onSwap={setRecipe} />
                  )}
                </div>
              )
            )}
          </div>

          {(!recipe.foodStyle || recipe.instructions) && <div className="recipe-instructions">
            <h4>How not to fuck it up</h4>

            <p>{recipe.instructions || "No instructions have been saved for this recipe yet."}</p>
          </div>}

          {!availability.ready && availability.total > 0 && (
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

          <MealSides sides={suggestion?.sides ?? []} />
          <MealActions
            key={(suggestion?.plannedMealId ?? suggestion?.savedId ?? recipe.name)}
            recipe={plannedMeal?.recipe ?? recipeSnapshot(recipe, suggestion?.savedId)}
            sides={suggestion?.sides}
            plan={plannedMeal}
            offerPlanning={!plannedMeal}
          />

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
              disabled={saved || Boolean(suggestion?.savedId)}
              onClick={saveGeneratedRecipe}
            >
              <Save size={17} />

              {suggestion?.savedId ? "Already on the menu" : saved ? "Saved, chef!" : "That's a keeper"}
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
