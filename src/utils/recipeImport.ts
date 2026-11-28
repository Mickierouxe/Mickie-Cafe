import type { Recipe, MealCategory } from "../data/recipes";
import type { Ingredient } from "../types";
import { ingredientNames, normalizeIngredient } from "./recipeAvailability";

type JsonObject = Record<string, unknown>;

function record(value: unknown): JsonObject | undefined {
  return value && typeof value === "object" && !Array.isArray(value) ? value as JsonObject : undefined;
}

function text(value: unknown): string {
  if (typeof value !== "string") return "";
  const template = document.createElement("template");
  template.innerHTML = value;
  return template.content.textContent?.trim() ?? "";
}

function findRecipe(value: unknown): JsonObject | undefined {
  if (Array.isArray(value)) {
    for (const entry of value) {
      const found = findRecipe(entry);
      if (found) return found;
    }
    return;
  }
  const object = record(value);
  if (!object) return;
  if ([object["@type"]].flat().some((type) =>
    type === "Recipe" || type === "https://schema.org/Recipe" || type === "http://schema.org/Recipe"
  )) return object;
  return findRecipe(object["@graph"]) ?? findRecipe(object.mainEntity);
}

function steps(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(steps);
  if (typeof value === "string") return text(value) ? [text(value)] : [];
  const entry = record(value);
  return entry ? steps(entry.itemListElement ?? entry.text) : [];
}

function minutes(value: unknown): number | undefined {
  if (typeof value !== "string") return;
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(value);
  if (!match?.slice(1).some(Boolean)) return;
  const [, days, hours, mins, seconds] = match.map((part) => Number(part ?? 0));
  const result = days * 1440 + hours * 60 + mins + Math.ceil(seconds / 60);
  return Number.isSafeInteger(result) ? result : undefined;
}

function image(value: unknown, source: string): string {
  const first: unknown = Array.isArray(value) ? value[0] : value;
  const url = typeof first === "string" ? first : record(first)?.url ?? record(first)?.contentUrl;
  if (typeof url !== "string" || !url.trim()) return "";
  try {
    const parsed = new URL(url, source);
    return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}

function splitIngredient(line: string, inventory: Ingredient[]) {
  const match = /^([\d\s/.,\u2013\u2014\u00bc\u00bd\u00be\u2153\u2154\u215b\u215c\u215d\u215e-]+\s*(?:(?:cups?|tablespoons?|tbsp|teaspoons?|tsp|ounces?|oz|pounds?|lbs?|grams?|g|kg|ml|liters?|pinch(?:es)?|cloves?|cans?)\.?\s+)?)(.+)$/i.exec(line);
  const quantity = match?.[1].trim() ?? "";
  const name = match?.[2].trim() ?? line;
  const cleaned = name.replace(/,.*$/, "");
  const key = normalizeIngredient(cleaned);
  const known = inventory.find((item) =>
    ingredientNames(item.name).some((alias) => ingredientNames(key).includes(alias))
  );
  return { name: known && cleaned === name ? known.name : name, quantity };
}

export function inferMealType(...hints: string[]): MealCategory | undefined {
  for (const hint of hints) {
    const value = hint.toLowerCase().replace(/[-_/]+/g, " ");
    if (/\b(breakfast|brunch|parfait|overnight oats|pancakes?|waffles?)\b/.test(value)) return "Breakfast";
    if (/\b(dinner|supper|main course|main dish|sheet pan|casserole|pasta|gnocchi|risotto)\b/.test(value)) return "Dinner";
    if (/\b(lunch|sandwich(?:es)?|wraps?|salad|lunchbox|panini)\b/.test(value)) return "Lunch";
  }
  return undefined;
}

export function parseRecipeText(input: string, source: string, inventory: Ingredient[]): Omit<Recipe, "id"> {
  const lines = input.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const ingredientsIndex = lines.findIndex((line) => /^ingredients\s*:?$/i.test(line));
  const instructionsIndex = lines.findIndex((line) => /^(instructions|directions|method|preparation|steps)\s*:?$/i.test(line));
  if (ingredientsIndex < 0 || instructionsIndex <= ingredientsIndex + 1 || instructionsIndex === lines.length - 1) {
    throw new Error("Paste the recipe with its Ingredients and Instructions or Directions headings.");
  }
  const ingredients = lines.slice(ingredientsIndex + 1, instructionsIndex).map((line) =>
    splitIngredient(line.replace(/^[•*–-]\s+/, ""), inventory)
  );
  const name = ingredientsIndex ? lines[0] : "Recipe from my links";
  const instructions = lines.slice(instructionsIndex + 1);
  const notes = instructions.findIndex((line) => /^(notes|nutrition|tips)\s*:?$/i.test(line));
  return {
    name, category: inferMealType(name, source) ?? "Dinner", section: "Website Finds",
    ingredients: ingredients.map(({ name: item }) => [item]),
    quantities: ingredients.map(({ quantity }) => quantity),
    instructions: instructions.slice(0, notes < 0 ? undefined : notes).join("\n\n"),
    sourceUrl: recipeLinkKey(source) ? source.trim() : undefined,
  };
}

export function parseRecipeHtml(html: string, source: string, inventory: Ingredient[]): Omit<Recipe, "id"> {
  const documentFragment = document.createElement("template");
  documentFragment.innerHTML = html;
  for (const script of documentFragment.content.querySelectorAll('script[type="application/ld+json"]')) {
    let recipe;
    try {
      recipe = findRecipe(JSON.parse(script.textContent?.trim() ?? ""));
    } catch {
      continue;
    }
    const name = text(recipe?.name);
    const ingredients = Array.isArray(recipe?.recipeIngredient)
      ? recipe.recipeIngredient.map(text).filter(Boolean).map((line) => splitIngredient(line, inventory))
      : [];
    if (!recipe || !name || !ingredients.length) continue;

    const categories = [recipe.recipeCategory].flat().map(text);
    const category = inferMealType(...categories, name, source) ?? "Dinner";
    const yieldLabel = [recipe.recipeYield].flat().map((entry) => String(entry ?? ""));
    const count = yieldLabel.map((label) => label.match(/^\s*(\d+)(?:\s*$|\s+(?:servings?|people)\b)/i)?.[1]).find(Boolean);
    const instructions = steps(recipe.recipeInstructions);
    const prep = minutes(recipe.prepTime);
    const cook = minutes(recipe.cookTime);
    return {
      name,
      category,
      section: "Website Finds",
      description: text(recipe.description),
      ingredients: ingredients.map(({ name: item }) => [item]),
      quantities: ingredients.map(({ quantity }) => quantity),
      instructions: instructions.map((step, index) => instructions.length > 1 ? (index + 1) + ". " + step : step).join("\n\n"),
      cookingTime: minutes(recipe.totalTime) ?? (prep === undefined && cook === undefined ? undefined : (prep ?? 0) + (cook ?? 0)),
      servings: Number(count) || undefined,
      imageUrl: image(recipe.image, source),
      sourceUrl: source,
    };
  }
  throw new Error("This page has no usable recipe details. You can still start a manual draft.");
}

export function recipeLinkKey(url: string) {
  try {
    const source = new URL(url.trim());
    if (!["https:", "http:"].includes(source.protocol) || source.username || source.password) return "";
    source.hash = "";
    for (const name of [...source.searchParams.keys()]) {
      if (/^utm_/i.test(name) || ["fbclid", "gclid", "epik"].includes(name)) source.searchParams.delete(name);
    }
    source.searchParams.sort();
    source.pathname = source.pathname.replace(/\/+$/, "") || "/";
    return source.href;
  } catch {
    return "";
  }
}

export function splitRecipeLinks(input: string) {
  const links = input.trim().split(/\s+/).filter(Boolean);
  return [...new Map(links.map((link) => [recipeLinkKey(link) || link, link])).values()];
}

export async function importRecipe(url: string, inventory: Ingredient[]) {
  let source: URL;
  try {
    source = new URL(url.trim());
    if (!["https:", "http:"].includes(source.protocol) || source.username || source.password) throw new Error();
  } catch {
    throw new Error("Enter a valid recipe website URL.");
  }
  if (/(^|\.)pinterest\.[a-z.]+$|(^|\.)pin\.it$/i.test(source.hostname)) {
    throw new Error("Open the pin and paste the original recipe website link here.");
  }

  let html: string;
  try {
    const response = await fetch(source.href, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error();
    html = await response.text();
  } catch {
    throw new Error("The browser couldn't read that website. You can still start a manual draft from the link.");
  }

  return parseRecipeHtml(html, source.href, inventory);
}
