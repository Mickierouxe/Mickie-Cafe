
import type { Ingredient } from "../types";
import { getMealSwaps, swapMealIngredient, type GeneratorOptions, type MealSuggestion } from "../utils/mealGenerator";

interface Props {
  suggestion: MealSuggestion;
  index: number;
  inventory: Ingredient[];
  options: GeneratorOptions;
  onSwap: (suggestion: MealSuggestion) => void;
}

export default function MealSwap({ suggestion, index, inventory, options, onSwap }: Props) {
  const swaps = getMealSwaps(suggestion, index, inventory, options);
  if (!swaps.length) return null;

  return (
    <details className="meal-swap">
      <summary>Absolutely fucking not.</summary>
      <select
        aria-label={"Replace " + suggestion.recipe.ingredients[index][0]}
        value=""
        onChange={(event) => {
          if (event.target.value !== "") {
            onSwap(swapMealIngredient(suggestion, index, swaps[Number(event.target.value)], options));
          }
        }}
      >
        <option value="">Pick a replacement</option>
        {swaps.map((swap, position) => (
          <option key={swap.name} value={position}>
            {swap.name}{swap.available ? " (in stock)" : " (missing)"}
          </option>
        ))}
      </select>
    </details>
  );
}
