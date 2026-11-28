import { useId, type ReactNode } from "react";
import { Coffee, CookingPot, Sandwich, Settings2, Shuffle } from "lucide-react";
import MealPreferences, { MealVibes, type Update } from "./MealPreferences";
import type { GeneratorOptions } from "../utils/mealGenerator";
import type { Ingredient } from "../types";
import "../styles/roulette.css";

const mealTypes = [
  { value: "Breakfast", label: "Breakfast", icon: Coffee },
  { value: "Lunch", label: "Lunch", icon: Sandwich },
  { value: "Dinner", label: "Dinner", icon: CookingPot },
  { value: "Any", label: "Surprise me", icon: Shuffle },
] as const;

export default function RouletteForm({
  options, update, ingredients, count, error, onRoll, rolled, showFilters = false, extraFilters, footer,
}: {
  options: GeneratorOptions;
  update: Update;
  ingredients: Ingredient[];
  count: number;
  error: string;
  onRoll: () => void;
  rolled: boolean;
  showFilters?: boolean;
  extraFilters?: ReactNode;
  footer: ReactNode;
}) {
  const id = useId();
  const filters = [
    options.effort !== "Any", Boolean(options.foodStyle), options.source !== "any",
    Boolean(options.preferredIngredient.trim()), options.templateId !== "any", options.includeSides === false,
  ].filter(Boolean).length;

  return (
    <form className="roulette-form" aria-labelledby={id + "-title"} noValidate onSubmit={(event) => {
      event.preventDefault();
      onRoll();
    }}>
      <header className="roulette-header">
        <div>
          <span className="eyebrow">Fridge Roulette</span>
          <h2 id={id + "-title"}>What the hell are we eating?</h2>
          <p>A little kitchen witchcraft for dinner indecision.</p>
        </div>
        <span className="roulette-emblem" aria-hidden="true"><Shuffle size={28} strokeWidth={1.5} /></span>
      </header>

      <div className="roulette-body">
        <fieldset className="roulette-fieldset">
          <legend>Meal type</legend>
          <div className="roulette-meal-types">
            {mealTypes.map(({ value, label, icon: Icon }) => (
              <button
                type="button" key={value} aria-pressed={options.category === value}
                onClick={() => update("category", value)}
              >
                <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <MealVibes craving={options.craving} onChange={(value) => update("craving", value)} />

        <div className="roulette-basics">
          <fieldset className="roulette-fieldset">
            <legend>What's in play</legend>
            <div className="roulette-stock-options">
              <label>
                <input
                  type="radio" name={id + "-stock"} checked={options.onlyInStock}
                  onChange={() => update("onlyInStock", true)}
                />
                In stock only
              </label>
              <label>
                <input
                  type="radio" name={id + "-stock"} checked={!options.onlyInStock}
                  onChange={() => update("onlyInStock", false)}
                />
                Allow missing ingredients
              </label>
            </div>
          </fieldset>

          <label className="kitchen-field roulette-servings">
            Servings
            <input
              type="number" min={1} max={12} inputMode="numeric" value={options.servings || ""}
              onChange={(event) => update("servings", Number(event.target.value))}
            />
          </label>
        </div>

        <details className="roulette-filters" open={showFilters || undefined}>
          <summary>
            <Settings2 size={17} aria-hidden="true" />
            More filters
            {filters > 0 && <span>{filters} active</span>}
          </summary>
          <MealPreferences options={options} update={update} hideCraving />
          <div className="kitchen-form-grid roulette-extra-filters">
            <label className="kitchen-field">
              Use a specific ingredient
              <input
                list={id + "-ingredients"} placeholder="e.g. Gnocchi"
                value={options.preferredIngredient}
                onChange={(event) => update("preferredIngredient", event.target.value)}
              />
            </label>
            <datalist id={id + "-ingredients"}>
              {ingredients.map((item) => <option key={item.id} value={item.name} />)}
            </datalist>
            {extraFilters}
          </div>
        </details>

        {error && <p className="roulette-error" role="alert">{error}</p>}
        <div className="roulette-footer">
          <p className="roulette-count" aria-live="polite">{count} {count === 1 ? "eligible meal" : "eligible meals"}</p>
          <button type="submit" className="primary-button roulette-roll">
            <Shuffle size={18} aria-hidden="true" />
            {rolled ? "Nah, give me something else" : "Do the thinking for me"}
          </button>
        </div>
        <div className="roulette-links">{footer}</div>
      </div>
    </form>
  );
}
