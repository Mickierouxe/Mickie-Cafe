
import IngredientOut from "../components/IngredientOut";
import { matchingIngredients } from "../utils/recipeAvailability";
import { useState } from "react";

import {
  ArrowLeft,
  Plus,
  X,
  Search,
  Check,
  Heart,
  Save,
} from "lucide-react";

import {
  useNavigate,
  useParams,
  useSearchParams,
  useLocation,
} from "react-router-dom";

import { useKitchen } from "../context/KitchenContext";
import { useRecipes } from "../context/RecipeContext";

import type {
  MealCategory,
  EffortLevel,
  Recipe,
} from "../data/recipes";

import { foodStyles, type FoodStyle } from "../data/householdRecipes";
import { inferMealType, recipeLinkKey } from "../utils/recipeImport";

import "../styles/cafe.css";
import "../styles/kitchen-upgrades.css";

export default function RecipeEditor() {
  const navigate = useNavigate();
  const location = useLocation();

  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const { ingredients } = useKitchen();

  const {
    recipes,
    addRecipe,
    updateRecipe,
  } = useRecipes();

  // Existing saved recipe
  const existing = recipes.find(
    (recipe) => recipe.id === id
  );

  // Recipe sent from Fridge Roulette
  const generated = location.state?.generatedRecipe as
    | Omit<Recipe, "id">
    | undefined;

  // Use whichever recipe we're working with
  const imported = location.state?.importedRecipe as Omit<Recipe, "id"> | undefined;
  const draft = existing ?? generated ?? imported;

  // FORM STATE

  const [name, setName] = useState(
    draft?.name ?? searchParams.get("title") ?? ""
  );

  const [category, setCategory] = useState<MealCategory>(
    draft?.category ?? inferMealType(searchParams.get("title") ?? "", searchParams.get("source") ?? "") ?? "Dinner"
  );

  const [section, setSection] = useState(
    draft?.section ?? "Homemade Favorites"
  );

  const [foodStyle, setFoodStyle] = useState<FoodStyle | "">(draft?.foodStyle ?? "");
  const [isSide, setIsSide] = useState(draft?.role === "side");

  const [description, setDescription] = useState(
    draft?.description ?? ""
  );

  const [instructions, setInstructions] = useState(
    draft?.instructions ?? ""
  );

  const [effort, setEffort] = useState<EffortLevel>(
    draft?.effort ?? "Stupid easy"
  );

  const [cookingTime, setCookingTime] = useState<number | "">(
    draft ? draft.cookingTime ?? "" : 15
  );

  const [servings, setServings] = useState<number | "">(
    draft ? draft.servings ?? "" : 2
  );

  const [favorite, setFavorite] = useState(
    draft?.favorite ?? false
  );

  const [imageUrl, setImageUrl] = useState(
    draft?.imageUrl ?? ""
  );

  const [sourceUrl, setSourceUrl] = useState(
    draft?.sourceUrl ??
      searchParams.get("source") ??
      ""
  );

  const [selected, setSelected] = useState<
    { options: string[]; quantity: string }[]
  >(
    (draft?.ingredients ?? []).map((options, index) => ({
      options,
      quantity: draft?.quantities?.[index] ?? "",
    }))
  );

  const [ingredientSearch, setIngredientSearch] =
    useState("");

  const [error, setError] = useState("");

  // INGREDIENT SEARCH

  const query = ingredientSearch.trim().toLowerCase();

  const results = ingredients
    .filter((item) =>
      item.name.toLowerCase().includes(query)
    )
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 12);

  function addSelectedIngredient(
    ingredientName: string
  ) {
    const cleanName = ingredientName.trim();

    if (!cleanName) return;

    const alreadySelected = selected.some((item) =>
      item.options.some(
        (option) =>
          option.toLowerCase() === cleanName.toLowerCase()
      )
    );

    if (alreadySelected) return;

    setSelected((previous) => [
      ...previous,
      {
        options: [cleanName],
        quantity: "",
      },
    ]);

    setIngredientSearch("");
    setError("");
  }

  function updateQuantity(
    index: number,
    quantity: string
  ) {
    setSelected((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, quantity }
          : item
      )
    );
  }

  function removeIngredient(index: number) {
    setSelected((previous) =>
      previous.filter(
        (_, itemIndex) => itemIndex !== index
      )
    );
  }

  // SAVE RECIPE

  function saveRecipe() {
    if (!name.trim()) {
      setError(
        "Bestie, this masterpiece needs a name."
      );
      return;
    }

    if (selected.length === 0) {
      setError(
        "We cannot make dinner out of hopes and dreams. Add an ingredient."
      );
      return;
    }

    if (
      servings !== "" && (!Number.isInteger(servings) || servings < 1)
    ) {
      setError(
        "At least one hungry creature needs to be fed."
      );
      return;
    }

    if (
      cookingTime !== "" && (!Number.isFinite(cookingTime) || cookingTime < 0)
    ) {
      setError("We cannot cook in negative time.");
      return;
    }

    const values: Omit<Recipe, "id"> = {
      name: name.trim(),

      category,

      section:
        section.trim() || "Homemade Favorites",

      description,
      instructions,
      effort,
      cookingTime: cookingTime === "" ? undefined : cookingTime,
      servings: servings === "" ? undefined : servings,
      favorite,
      imageUrl,
      sourceUrl,
      templateId: draft?.templateId,
      foodStyle: foodStyle || undefined,
      role: isSide ? "side" : undefined,

      ingredients: selected.map(
        (item) => item.options
      ),

      quantities: selected.map(
        (item) => item.quantity
      ),
    };

    const source = recipeLinkKey(sourceUrl);
    const linkIdea = source && recipes.find((recipe) => recipe.ingredients.length === 0 && recipeLinkKey(recipe.sourceUrl ?? "") === source);
    if (existing) {
      updateRecipe(existing.id, values);
    } else if (linkIdea) {
      updateRecipe(linkIdea.id, values);
    } else {
      addRecipe(values);
    }

    navigate("/menu");
  }

  // RECIPE NOT FOUND

  if (id && !existing) {
    return (
      <div className="cafe-empty">
        <h3>Well, shit.</h3>

        <p>
          This recipe has apparently left the building.
        </p>

        <button
          className="primary-button"
          onClick={() => navigate("/menu")}
        >
          Back to the delicious things
        </button>
      </div>
    );
  }

  return (
    <div className="cafe-page">

      <button
        className="kitchen-back-button"
        onClick={() => navigate("/menu")}
      >
        <ArrowLeft size={17} />
        Back to the delicious things
      </button>

      {/* PAGE HEADER */}

      <header className="cafe-header">
        <span className="eyebrow">
          FROM THE RECIPE GRIMOIRE
        </span>

        <h2>
          {existing
            ? "A little recipe surgery"
            : generated
              ? "Okay, chef. We cooked."
              : imported ? "Dinner inspiration, imported" : "Fine, we'll do it ourselves."}
        </h2>

        <p>
          {generated
            ? "The thinking is done. Tweak it if you want, then save that bad boy."
            : existing
              ? "Even culinary masterpieces need a little maintenance."
              : imported ? "Check the ingredients and instructions, then save it to the menu." : "Write down the spell before you forget what went in it."}
        </p>
      </header>

      {/* GENERATED RECIPE BANNER */}

      {generated && !existing && (
        <div
          className="quick-food-banner"
          style={{ marginBottom: "24px" }}
        >
          <Check size={28} />

          <div>
            <h3>The fridge gods have spoken.</h3>

            <p>
              Your recipe is already filled out.
              No administrative work required.
            </p>
          </div>
        </div>
      )}

      <form
        className="recipe-editor"
        onSubmit={(event) => {
          event.preventDefault();
          saveRecipe();
        }}
      >

        {/* RECIPE DETAILS */}

        <section className="cafe-card">
          <h3>The delicious details</h3>

          <label className="kitchen-field">
            What are we calling this masterpiece?

            <input
              required
              value={name}
              placeholder="Emotional support gnocchi..."
              onChange={(event) =>
                setName(event.target.value)
              }
            />
          </label>

          <label className="kitchen-field">
            What's so great about it?

            <textarea
              rows={3}
              value={description}
              placeholder="Creamy, delicious, and doesn't require seventeen dishes."
              onChange={(event) =>
                setDescription(event.target.value)
              }
            />
          </label>

          <div className="kitchen-form-grid">

            <label className="kitchen-field">
              When are we eating this?

              <select
                value={category}
                onChange={(event) =>
                  setCategory(
                    event.target.value as MealCategory
                  )
                }
              >
                <option value="Breakfast">
                  Breakfast
                </option>

                <option value="Lunch">
                  Lunch
                </option>

                <option value="Dinner">
                  Dinner
                </option>
              </select>
            </label>

            <label className="kitchen-field">
              Where does this deliciousness belong?

              <input
                value={section}
                placeholder="Current food obsessions"
                onChange={(event) =>
                  setSection(event.target.value)
                }
              />
            </label>

            <label className="kitchen-field">
              Food style
              <select value={foodStyle} onChange={(event) => setFoodStyle(event.target.value as FoodStyle | "")}>
                <option value="">No food style</option>
                {Object.entries(foodStyles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>

            <label className="quick-food-check">
              <input type="checkbox" checked={isSide} onChange={(event) => setIsSide(event.target.checked)} />
              This is a side dish
            </label>

            <label className="kitchen-field">
              How much emotional labor?

              <select
                value={effort}
                onChange={(event) =>
                  setEffort(
                    event.target.value as EffortLevel
                  )
                }
              >
                <option value="No thinking">
                  Barely functioning
                </option>

                <option value="Stupid easy">
                  Minimal dishes or I'm out
                </option>

                <option value="A little effort">
                  A little kitchen magic
                </option>

                <option value="Cooking for fun">
                  Michelin star delusions
                </option>
              </select>
            </label>

            <label className="kitchen-field">
              How long is this going to take? (min)

              <input
                type="number"
                min={0}
                value={cookingTime}
                onChange={(event) =>
                  setCookingTime(event.target.value === "" ? "" : event.target.valueAsNumber)
                }
              />
            </label>

            <label className="kitchen-field">
              How many hungry creatures?

              <input
                type="number"
                min={1}
                value={servings}
                onChange={(event) =>
                  setServings(event.target.value === "" ? "" : event.target.valueAsNumber)
                }
              />
            </label>

          </div>
        </section>

        {/* INGREDIENTS */}

        <section className="cafe-card">
          <h3>Shit you'll need</h3>

          <p className="meal-description">
            Things that will hopefully become dinner.
          </p>

          <div className="cafe-search">
            <Search size={18} />

            <input
              placeholder="Where the hell are the mushrooms?"
              aria-label="Search recipe ingredients"
              value={ingredientSearch}
              onChange={(event) =>
                setIngredientSearch(event.target.value)
              }
            />

            {ingredientSearch && (
              <button
                type="button"
                className="kitchen-icon-button"
                aria-label="Clear search"
                onClick={() => setIngredientSearch("")}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* INGREDIENT SEARCH RESULTS */}

          {query && (
            <div className="ingredient-picker">

              {results.map((item) => {
                const alreadySelected = selected.some(
                  (entry) =>
                    entry.options.some(
                      (option) =>
                        option.toLowerCase() ===
                        item.name.toLowerCase()
                    )
                );

                return (
                  <button
                    type="button"
                    className="ingredient-picker-option"
                    key={item.id}
                    disabled={alreadySelected}
                    onClick={() =>
                      addSelectedIngredient(item.name)
                    }
                  >
                    <div>
                      <strong>{item.name}</strong>
                      <small>{item.category}</small>
                    </div>

                    <span
                      className={
                        item.inStock
                          ? "stock-yes"
                          : "stock-no"
                      }
                    >
                      {item.inStock
                        ? "We have the goods"
                        : "Gone. Devastating."}
                    </span>

                    {alreadySelected ? (
                      <Check size={16} />
                    ) : (
                      <Plus size={16} />
                    )}
                  </button>
                );
              })}

              {!ingredients.some(
                (item) =>
                  item.name.toLowerCase() === query
              ) && (
                <button
                  type="button"
                  className="cafe-secondary-button"
                  onClick={() =>
                    addSelectedIngredient(
                      ingredientSearch
                    )
                  }
                >
                  <Plus size={16} />

                  Add "{ingredientSearch}" anyway
                </button>
              )}

            </div>
          )}

          {/* SELECTED INGREDIENTS */}

          {selected.length === 0 && (
            <p className="meal-description">
              Currently cooking with vibes alone.
              Search for something edible above.
            </p>
          )}

          {selected.map((item, index) => {
            const available = matchingIngredients(item.options, ingredients).find((ingredient) => ingredient.inStock);

            return (
              <div
                className="recipe-ingredient-row"
                key={index}
              >
                <div>
                  <strong>
                    {item.options.join(" or ")}
                  </strong>

                  <small
                    className={
                      available
                        ? "stock-yes"
                        : "stock-no"
                    }
                  >
                    {available
                      ? "We have the goods"
                      : "Missing. Rude."}
                  </small>
                  <IngredientOut id={available?.id} name={available?.name ?? item.options[0]} />
                </div>

                <input
                  aria-label={`Quantity of ${item.options[0]}`}
                  placeholder="e.g. 1 cup"
                  value={item.quantity}
                  onChange={(event) =>
                    updateQuantity(
                      index,
                      event.target.value
                    )
                  }
                />

                <button
                  type="button"
                  className="kitchen-icon-button"
                  aria-label="Remove ingredient"
                  onClick={() =>
                    removeIngredient(index)
                  }
                >
                  <X size={18} />
                </button>
              </div>
            );
          })}

        </section>

        {/* COOKING INSTRUCTIONS */}

        <section className="cafe-card">
          <h3>How not to fuck it up</h3>

          <label className="kitchen-field">
            The actual cooking part

            <textarea
              rows={8}
              placeholder={
                "1. Locate the kitchen.\n" +
                "2. Acquire ingredients.\n" +
                "3. Perform culinary witchcraft."
              }
              value={instructions}
              onChange={(event) =>
                setInstructions(event.target.value)
              }
            />
          </label>
        </section>

        {/* RECIPE INSPIRATION */}

        <section className="cafe-card">
          <h3>Pinterest made me do it</h3>

          <p className="meal-description">
            Another day, another food obsession.
          </p>

          <label className="kitchen-field">
            Where did we find this deliciousness?

            <input
              type="url"
              placeholder="https://..."
              value={sourceUrl}
              onChange={(event) =>
                setSourceUrl(event.target.value)
              }
            />
          </label>

          <label className="kitchen-field">
            Food glamour shot (image URL)

            <input
              type="url"
              placeholder="https://..."
              value={imageUrl}
              onChange={(event) =>
                setImageUrl(event.target.value)
              }
            />
          </label>

          {imageUrl && (
            <img
              className="recipe-cover-image"
              src={imageUrl}
              alt="Our delicious masterpiece"
            />
          )}

          <button
            type="button"
            className={`cafe-secondary-button ${
              favorite ? "is-favorite" : ""
            }`}
            onClick={() =>
              setFavorite((previous) => !previous)
            }
          >
            <Heart
              size={18}
              fill={
                favorite ? "currentColor" : "none"
              }
            />

            {favorite
              ? "Officially obsessed"
              : "Make this my entire personality"}
          </button>

        </section>

        {/* ERROR MESSAGE */}

        {error && (
          <p className="kitchen-error">
            {error}
          </p>
        )}

        {/* SAVE AND CANCEL */}

        <div className="cafe-footer">

          <button
            type="button"
            className="cafe-secondary-button"
            onClick={() => navigate("/menu")}
          >
            Never mind, bestie
          </button>

          <button
            className="primary-button"
            type="submit"
          >
            <Save size={18} />

            That's a keeper
          </button>

        </div>
      </form>
    </div>
  );
}
