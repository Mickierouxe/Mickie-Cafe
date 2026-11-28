import type { Recipe } from "../data/recipes";
import type { Ingredient } from "../types";
import { defaultGeneratorOptions, getMealPool } from "./mealGenerator";
import { getRecipeAvailability, ingredientNames, matchingIngredients, normalizeIngredient } from "./recipeAvailability";
import { ingredientKey, recipeSnapshot } from "./weeklyKitchen";

const productWords: Record<string, string> = {
  "baby spinach": "Spinach",
  "baby arugula": "Arugula",
  "diced tomato": "Diced tomatoes",
  "strawberry": "Strawberries",
  "blueberry": "Blueberries",
  "grape tomatoes": "Cherry tomatoes",
  "roma tomatoes": "Slicing tomatoes",
  "roma tomato": "Slicing tomatoes",
  tomatoes: "Slicing tomatoes",
  "whole milk": "Milk",
  "chicken strips": "Frozen chicken tenders",
  scallions: "Green onions",
};

export function splitGroceryNames(text: string) {
  const names = text.split(/[\n,;]+/).map((line) =>
    line.trim().replace(/^[•*–-]\s+/, "").replace(/^\d+\s*[x×]\s+/i, "").trim()
  ).filter((line) => /[\p{L}]/u.test(line));
  return [...new Map(names.map((name) => [ingredientKey(name), name])).values()];
}

function productVocabulary(inventory: Ingredient[], recipes: Recipe[]) {
  const names = [...inventory.map((item) => item.name), ...recipes.flatMap((recipe) => recipe.ingredients.flat())];
  const vocabulary = new Map<string, string>();
  for (const name of names) {
    for (const alias of ingredientNames(name)) {
      if (!vocabulary.has(alias)) vocabulary.set(alias, name);
    }
  }
  for (const [alias, name] of Object.entries(productWords)) vocabulary.set(alias, name);
  return vocabulary;
}

export function resolveHaul(text: string, inventory: Ingredient[], recipes: Recipe[], textFromImage = false) {
  const vocabulary = productVocabulary(inventory, recipes);
  const entries = [...vocabulary].sort(([a], [b]) => b.length - a.length);
  const products = splitGroceryNames(text).flatMap((line) => {
    const normalized = normalizeIngredient(line).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const padded = " " + normalized + " ";
    const exact = vocabulary.get(normalizeIngredient(line));
    const specific = exact ?? entries.find(([alias]) => {
      const label = alias.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
      return label && padded.includes(" " + label + " ");
    })?.[1];
    const name = specific ?? (textFromImage ? undefined : line);
    if (!name) return [];
    const existing = matchingIngredients([name], inventory);
    return [existing.find((item) => item.inStock)?.name ?? existing[0]?.name ?? name];
  });
  return [...new Map(products.map((name) => [ingredientKey(name), name])).values()];
}

export function withHaulInStock(inventory: Ingredient[], names: string[]) {
  const next = [...inventory];
  for (const name of names) {
    const matches = matchingIngredients([name], next);
    const best = matches.find((item) => item.inStock) ?? matches[0];
    if (best) {
      const index = next.findIndex((item) => item.id === best.id);
      if (!best.inStock) next[index] = { ...best, inStock: true, stockChangeId: undefined };
    } else {
      const key = "haul:" + ingredientKey(name);
      const id = next.some((item) => item.id === key) ? key + ":" + next.length : key;
      next.push({ id, name, category: "Groceries", group: "rotation", inStock: true });
    }
  }
  return next;
}

export function getHaulSuggestions(names: string[], inventory: Ingredient[], recipes: Recipe[]) {
  if (!names.length) return [];
  const projected = withHaulInStock(inventory, names);
  const haul = new Set(names.map(ingredientKey));
  const options = {
    ...defaultGeneratorOptions(), category: "Any", onlyInStock: false, includeSides: false, servings: 1,
  } as const;
  return getMealPool(projected, options, recipes).candidates.flatMap((candidate) => {
    const recipe = recipeSnapshot(candidate.recipe, candidate.savedId);
    const availability = getRecipeAvailability(recipe, projected);
    const used = [...new Set(availability.requirements.flatMap((item) =>
      item.available && haul.has(ingredientKey(item.name)) ? [item.name] : []
    ))];
    return used.length ? [{ recipe, availability, used }] : [];
  }).sort((a, b) => Number(b.availability.ready) - Number(a.availability.ready)
    || b.used.length - a.used.length || a.availability.missing.length - b.availability.missing.length
    || a.recipe.name.localeCompare(b.recipe.name));
}
