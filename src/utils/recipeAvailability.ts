
import type { Recipe } from "../data/recipes";
import type { Ingredient } from "../types";
import { initialIngredients } from "../data/ingredients";

export function getRecipeAvailability(
  recipe: Recipe,
  inventory: Ingredient[]
) {
  const requirements = recipe.ingredients.map((options) => {
    const matches = inventory.filter((item) =>
      options.some((name) => {
        const original = initialIngredients.find(
          (entry) => entry.name === name
        );

        return (
          item.id === original?.id ||
          item.name.toLowerCase() === name.toLowerCase()
        );
      })
    );

    const available = matches.find((item) => item.inStock);
    const preferred = available ?? matches[0];

    return {
      name: preferred?.name ?? options[0],
      ingredientId: preferred?.id,
      options,
      available: Boolean(available),
    };
  });

  const missing = requirements.filter(
    (item) => !item.available
  );

  const availableCount = requirements.length - missing.length;

  return {
    requirements,
    missing,
    availableCount,
    total: requirements.length,
    percentage: Math.round(
      (availableCount / requirements.length) * 100
    ),
    ready: missing.length === 0,
  };
}
