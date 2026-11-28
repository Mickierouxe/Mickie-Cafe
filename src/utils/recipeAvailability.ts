
import type { Recipe } from "../data/recipes";
import type { Ingredient } from "../types";
import { convenienceIngredients, initialIngredients } from "../data/ingredients";


const aliases = [
  ["frozen chicken tenders", "frozen chicken strips"],
  ["boxed macaroni and cheese", "boxed mac and cheese", "boxed mac & cheese"],
  ["cooked shredded chicken", "shredded rotisserie chicken", "rotisserie chicken"],
  ["instant ramen", "ramen noodles"],
  ["prepared bbq pulled pork", "cooked bbq pulled pork"],
  ["malt-o-meal", "malt o meal", "malto meal"],
  ["steak portions", "fresh steak", "steak", "frozen steak"],
  ["salmon portions", "salmon", "frozen salmon"],
  ["shredded cheddar", "cheddar", "cheddar cheese"],
  ["slicing tomatoes", "tomatoes", "tomato"],
  ["cucumbers", "cucumber"],
  ["bell peppers", "bell pepper"],
  ["mushrooms", "mushroom"],
  ["potatoes", "potato"],
  ["sweet potatoes", "sweet potato"],
  ["eggs", "egg"],
];

export const normalizeIngredient = (name: string) =>
  name.trim().toLowerCase().replace(/\s+/g, " ");

export function ingredientNames(name: string) {
  const key = normalizeIngredient(name);
  return aliases.find((group) => group.includes(key)) ?? [key];
}

const originalIdsByName = new Map([...initialIngredients, ...convenienceIngredients].map((item) => [normalizeIngredient(item.name), item.id]));

export function matchingIngredients(names: string[], inventory: Ingredient[]) {
  const aliases = new Set(names.flatMap(ingredientNames));
  const ids = new Set([...aliases].map((name) => originalIdsByName.get(name)));
  return inventory.filter((item) => ids.has(item.id) || ingredientNames(item.name).some((name) => aliases.has(name)));
}

export function getRecipeAvailability(
  recipe: Pick<Recipe, "ingredients">,
  inventory: Ingredient[]
) {
  const requirements = recipe.ingredients.map((options) => {
    const matches = matchingIngredients(options, inventory);
    const available = matches.find((item) => item.inStock);
    const preferred = available ?? matches[0];

    return {
      name: preferred?.name ?? options[0] ?? "Unknown ingredient",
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
    percentage: requirements.length ? Math.round(
      (availableCount / requirements.length) * 100
    ) : 0,
    ready: requirements.length > 0 && missing.length === 0,
  };
}
