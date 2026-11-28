
import { foodStyles, type FoodStyle } from "../data/householdRecipes";
import { cravings, type Craving } from "../data/mealMetadata";
import "../styles/meal-preferences.css";
import type { GeneratorOptions } from "../utils/mealGenerator";

export type Update = <K extends keyof GeneratorOptions>(key: K, value: GeneratorOptions[K]) => void;

const vibes: Record<Craving, string> = {
  any: "Anything goes", creamy: "Emotional support cheese", fresh: "Fresh start", hearty: "Big dinner energy",
  sweet: "Sweet tooth", spicy: "A little heat", cafe: "Cute caf\u00e9 era", crunchy: "Crunch time",
};

export function MealVibes({ craving, onChange }: { craving: Craving; onChange: (value: Craving) => void }) {
  return (
    <fieldset className="roulette-vibes">
      <legend>Pick a vibe</legend>
      <div className="roulette-vibe-options">
        {(Object.keys(vibes) as Craving[]).map((value) => (
          <button
            key={value}
            type="button"
            className="roulette-vibe"
            aria-pressed={craving === value}
            title={cravings[value]}
            onClick={() => onChange(value)}
          >{vibes[value]}</button>
        ))}
      </div>
    </fieldset>
  );
}

export default function MealPreferences({ options, update, hideCraving = false }: { options: GeneratorOptions; update: Update; hideCraving?: boolean }) {
  return (
    <div className="kitchen-form-grid roulette-preference-fields">
      {!hideCraving && <label className="kitchen-field">
        Craving
        <select value={options.craving} onChange={(event) => update("craving", event.target.value as Craving)}>
          {Object.entries(cravings).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>}

      <label className="kitchen-field">
        Effort
        <select value={options.effort} onChange={(event) => update("effort", event.target.value as GeneratorOptions["effort"])}>
          <option value="Any">I'm basically a chef</option>
          <option value="quick">Barely alive (up to 10 min)</option>
          <option value="moderate">A little kitchen magic (up to 25 min)</option>
          <option value="minimal">Fuck doing dishes</option>
        </select>
      </label>

      <label className="kitchen-field">
        Food style
        <select value={options.foodStyle ?? ""} onChange={(event) => update("foodStyle", (event.target.value || undefined) as FoodStyle | undefined)}>
          <option value="">All food styles</option>
          {Object.entries(foodStyles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>

      <label className="quick-food-check">
        <input type="checkbox" checked={options.includeSides !== false} onChange={(event) => update("includeSides", event.target.checked)} />
        Suggest compatible sides
      </label>

      <label className="kitchen-field">
        Recipe source
        <select value={options.source} onChange={(event) => update("source", event.target.value as GeneratorOptions["source"])}>
          <option value="any">Just Feed Me</option>
          <option value="saved">Old Reliable</option>
          <option value="links">From My Links</option>
          <option value="new">Culinary Witchcraft</option>
        </select>
      </label>
    </div>
  );
}
