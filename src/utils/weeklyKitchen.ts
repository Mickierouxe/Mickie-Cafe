import type { MealCategory, Recipe } from "../data/recipes";
import type { GroceryItem, Ingredient, PlannedNeed } from "../types";
import { getRecipeAvailability, ingredientNames, matchingIngredients } from "./recipeAvailability";

export const planCategories = ["Breakfast", "Lunch", "Dinner", "Snack", "Meal prep"] as const;
export type PlanCategory = typeof planCategories[number];
export type Feedback = "loved" | "okay" | "pass";

export interface PlannedMeal {
  id: string;
  recipe: Recipe;
  sides: Recipe[];
  category: PlanCategory;
  servings: number;
  addedAt: string;
  completionId?: string;
}

export interface MadeMeal {
  id: string;
  recipe: Recipe;
  recipeId: string;
  plannedMealId?: string;
  category?: PlanCategory;
  date: string;
  servings: number;
  feedback?: Feedback;
  note?: string;
  favorite: boolean;
  clearedNeeds?: GroceryAddition[];
}

export const ingredientKey = (name: string) => ingredientNames(name)[0];

export function recipeSnapshot(recipe: Recipe | Omit<Recipe, "id">, id?: string): Recipe {
  const key = [recipe.templateId ?? recipe.name, ...recipe.ingredients.flat()].map(ingredientKey).join("|");
  return { ...recipe, id: id ?? ("id" in recipe ? recipe.id : "roulette:" + key) };
}

const unitGroups: Record<string, [string, number, string]> = {
  cup: ["volume", 48, "cup"], cups: ["volume", 48, "cup"],
  tbsp: ["volume", 3, "tbsp"], tablespoon: ["volume", 3, "tbsp"], tablespoons: ["volume", 3, "tbsp"],
  tsp: ["volume", 1, "tsp"], teaspoon: ["volume", 1, "tsp"], teaspoons: ["volume", 1, "tsp"],
  "fl oz": ["volume", 6, "fl oz"],
  ml: ["metric volume", 1, "ml"], l: ["metric volume", 1000, "l"],
  g: ["metric weight", 1, "g"], kg: ["metric weight", 1000, "kg"],
  oz: ["weight", 1, "oz"], ounce: ["weight", 1, "oz"], ounces: ["weight", 1, "oz"],
  lb: ["weight", 16, "lb"], lbs: ["weight", 16, "lb"], pound: ["weight", 16, "lb"], pounds: ["weight", 16, "lb"],
};

function parseQuantity(input: string) {
  const fractions: Record<string, string> = { "\u00bc": "1/4", "\u00bd": "1/2", "\u00be": "3/4", "\u2153": "1/3", "\u2154": "2/3", "\u215b": "1/8", "\u215c": "3/8", "\u215d": "5/8", "\u215e": "7/8" };
  const normalized = input.trim().replace(/[\u00bc\u00bd\u00be\u2153\u2154\u215b-\u215e]/g, (part) => " " + fractions[part]).trim();
  const match = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(?:\s+([a-z][a-z .-]*?))?(\s*\([^()]+\))?$/i.exec(normalized);
  if (!match || /\b(or|to|per|plus|and)\b/i.test(match[2] ?? "")) return;
  const amount = match[1].split(/\s+/).reduce((total, part) => {
    const [top, bottom = "1"] = part.split("/");
    return total + Number(top) / Number(bottom);
  }, 0);
  if (!Number.isFinite(amount) || amount <= 0) return;
  const unit = (match[2] ?? "").trim().toLowerCase().replace(/\.$/, "");
  const suffix = match[3]?.trim() ?? "";
  const singular = /^(eggs|slices|cans|boxes|bags|buns|tortillas|packets|pouches|servings|tenders|spears|handfuls|cups|rolls|shells|jars|steaks)$/.test(unit)
    ? unit.replace(/boxes$/, "box").replace(/pouches$/, "pouch").replace(/s$/, "") : unit;
  const [group, factor, label] = unitGroups[unit] ?? [singular, 1, singular];
  return { amount, group: group + "|" + suffix.toLowerCase(), factor, unit: label, suffix };
}

function quantityLabel(amount: number, unit: string, suffix: string) {
  const rounded = Math.round(amount * 100) / 100;
  const label = ["cup", "egg", "slice", "can", "box", "bag", "bun", "tortilla", "packet", "pouch", "serving", "tender", "spear", "handful", "roll", "shell", "jar", "steak"].includes(unit) && rounded > 1
    ? unit + (unit === "box" || unit === "pouch" ? "es" : "s") : unit;
  return [rounded || amount, label, suffix].filter(Boolean).join(" ");
}

export function scaledQuantity(quantity: string | undefined, servings: number, original = 1) {
  if (!quantity || servings === original) return quantity;
  const parsed = parseQuantity(quantity);
  return parsed && original > 0
    ? quantityLabel(parsed.amount * servings / original, parsed.unit, parsed.suffix)
    : quantity + " (as written for " + original + ")";
}

export function combinedQuantities(needs: PlannedNeed[]) {
  const totals = new Map<string, { amount: number; factor: number; unit: string; suffix: string }>();
  const separate: string[] = [];
  for (const { quantity } of needs) {
    if (!quantity) continue;
    const parsed = parseQuantity(quantity);
    if (!parsed) { separate.push(quantity); continue; }
    const existing = totals.get(parsed.group);
    if (existing) existing.amount += parsed.amount * parsed.factor;
    else totals.set(parsed.group, { ...parsed, amount: parsed.amount * parsed.factor });
  }
  const quantities = [...Array.from(totals.values(), ({ amount, factor, unit, suffix }) => quantityLabel(amount / factor, unit, suffix)), ...separate];
  if (quantities.length && needs.some(({ quantity }) => !quantity)) quantities.push("additional amount unspecified");
  return quantities;
}

export function plannedMealLabels(needs: PlannedNeed[]) {
  const names = new Map(needs.map(({ mealId, mealName }) => [mealId, mealName]));
  const counts = new Map<string, number>();
  for (const name of names.values()) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].map(([name, count]) => count > 1 ? name + " ×" + count : name);
}

export function mealRequirements(meal: PlannedMeal, inventory: Ingredient[]) {
  return [meal.recipe, ...meal.sides].flatMap((recipe, position) =>
    getRecipeAvailability(recipe, inventory).requirements.map((requirement, index) => ({
      ...requirement,
      quantity: scaledQuantity(recipe.quantities?.[index], position === 0 ? meal.servings : recipe.servings ?? 1, recipe.servings ?? 1),
      dish: position === 0 ? undefined : recipe.name,
    }))
  );
}

export function todayPossibilities(meals: PlannedMeal[], recipes: Recipe[], inventory: Ingredient[]) {
  const planned = meals.filter((meal) => !meal.completionId && meal.recipe.ingredients.length > 0).flatMap((meal) => {
    const requirements = mealRequirements(meal, inventory);
    if (!requirements.every((item) => item.available)) return [];
    return [{ key: meal.id, recipe: meal.recipe, plan: meal, ingredients: requirements.filter((item) => !item.dish) }];
  });
  if (planned.length) return planned.slice(0, 4);

  return recipes.filter((recipe) => recipe.role !== "side").flatMap((recipe) => {
    const availability = getRecipeAvailability(recipe, inventory);
    if (!availability.ready) return [];
    return [{
      key: recipe.id, recipe, plan: undefined,
      ingredients: availability.requirements.map((item, index) => ({ ...item, quantity: recipe.quantities?.[index] })),
    }];
  }).sort((a, b) => Number(Boolean(b.recipe.favorite)) - Number(Boolean(a.recipe.favorite))).slice(0, 4);
}

export interface GroceryAddition {
  name: string;
  ingredientId?: string;
  plannedNeed?: PlannedNeed;
  depletionId?: string;
}

export function groceryNeeds(meals: PlannedMeal[], inventory: Ingredient[], extraKeys: string[] = []): GroceryAddition[] {
  return meals.filter((meal) => !meal.completionId).flatMap((meal) =>
    mealRequirements(meal, inventory).filter((item) => !item.available || extraKeys.includes(meal.id + ":" + ingredientKey(item.name)))
      .map((item) => ({
        name: item.name, ingredientId: item.ingredientId,
        plannedNeed: { mealId: meal.id, mealName: meal.recipe.name, quantity: item.quantity, force: extraKeys.includes(meal.id + ":" + ingredientKey(item.name)) },
      }))
  );
}

export function mergeGroceries(items: GroceryItem[], additions: GroceryAddition[], replaceMeals: string[] = [], removeDepletion?: string) {
  const next = items.map((item) => ({
    ...item,
    plannedNeeds: item.plannedNeeds?.filter((need) => !replaceMeals.includes(need.mealId)),
    depletionIds: item.depletionIds?.filter((id) => id !== removeDepletion),
  }));
  for (const addition of additions) {
    const { name, ingredientId, plannedNeed, depletionId } = addition;
    const key = ingredientKey(name);
    const index = next.findIndex((item) => (ingredientId && item.ingredientId === ingredientId) || ingredientKey(item.name) === key);
    const existing = index < 0 ? undefined : next[index];
    const row = {
      id: existing?.id ?? crypto.randomUUID(),
      name: existing?.name ?? name,
      ingredientId: existing?.ingredientId ?? ingredientId,
      checked: existing?.checked ?? false,
      manual: (!plannedNeed && !depletionId) || (existing ? existing.manual !== false : false),
      plannedNeeds: plannedNeed ? [...(existing?.plannedNeeds ?? []), plannedNeed] : existing?.plannedNeeds,
      depletionIds: depletionId ? [...new Set([...(existing?.depletionIds ?? []), depletionId])] : existing?.depletionIds,
    };
    if (index < 0) next.push(row);
    else next[index] = row;
  }
  return next.filter((item) => item.manual !== false || item.plannedNeeds?.length || item.depletionIds?.length || item.checked);
}

export function applyPurchase(inventory: Ingredient[], items: GroceryItem[]) {
  let updated = [...inventory];
  for (const item of items.filter(({ checked }) => checked)) {
    const linked = updated.find(({ id }) => id === item.ingredientId);
    const planned = Boolean(item.plannedNeeds?.length || item.depletionIds?.length);
    const ingredient = linked ?? (planned ? matchingIngredients([item.name], updated)[0] : undefined);
    if (ingredient) updated = updated.map((entry) => entry.id === ingredient.id ? { ...entry, inStock: true, stockChangeId: undefined } : entry);
    else if (planned) updated.push({ id: item.id, name: item.name, category: "Groceries", group: "rotation", inStock: true });
  }
  return updated;
}

export function changeStock(ingredients: Ingredient[], ids: string[], inStock: boolean, stockChangeId?: string) {
  return ingredients.map((item) => ids.includes(item.id) && item.inStock !== inStock ? { ...item, inStock, stockChangeId } : item);
}

export function restoreStock(ingredients: Ingredient[], completionId: string) {
  return changeStock(ingredients, ingredients.filter((item) => item.stockChangeId === completionId).map(({ id }) => id), true);
}

export function mealStats(history: MadeMeal[]) {
  const stats = new Map<string, { count: number; last: string; lastLoved?: string; loved: number; passed: number; favorite: boolean }>();
  for (const meal of history) {
    const previous = stats.get(meal.recipeId);
    stats.set(meal.recipeId, {
      count: (previous?.count ?? 0) + 1,
      last: previous && previous.last > meal.date ? previous.last : meal.date,
      lastLoved: meal.feedback === "loved" && (!previous?.lastLoved || meal.date > previous.lastLoved) ? meal.date : previous?.lastLoved,
      loved: (previous?.loved ?? 0) + Number(meal.feedback === "loved"),
      passed: (previous?.passed ?? 0) + Number(meal.feedback === "pass"),
      favorite: Boolean(previous?.favorite || meal.favorite),
    });
  }
  return stats;
}

export function recommendMeals(recipes: Recipe[], history: MadeMeal[], planned: PlannedMeal[], inventory: Ingredient[], now: number, variety = false) {
  const stats = mealStats(history);
  const breakfastLunch = new Map<MealCategory, number>();
  for (const entry of history) {
    const kind = entry.category ?? entry.recipe.category;
    if (kind === "Breakfast" || kind === "Lunch") breakfastLunch.set(kind, (breakfastLunch.get(kind) ?? 0) + 1);
  }
  const active = planned.filter(({ completionId }) => !completionId);
  const shared = new Set(active.flatMap(({ recipe }) => recipe.ingredients.flat().map(ingredientKey)));
  const source = new Map([...history.map(({ recipe }) => recipe), ...recipes].map((recipe) => [recipe.id, recipe]));
  return [...source.values()].filter((recipe) => recipe.role !== "side" && recipe.ingredients.length > 0).map((recipe) => {
    const stat = stats.get(recipe.id);
    const age = stat ? (now - Date.parse(stat.last)) / 86_400_000 : Infinity;
    const availability = getRecipeAvailability(recipe, inventory);
    const favorite = recipe.favorite ?? stat?.favorite;
    const lovedRecently = Boolean(stat?.lastLoved && (now - Date.parse(stat.lastLoved)) / 86_400_000 <= 21);
    const overlap = recipe.ingredients.filter((row) => row.some((name) => shared.has(ingredientKey(name)))).length;
    const used = active.some((meal) => meal.recipe.id === recipe.id);
    const reasons: string[] = [];
    if (availability.ready) reasons.push("In stock");
    if (favorite && age >= 7) reasons.push("Favorite due for a comeback");
    if (lovedRecently) reasons.push("Recently loved");
    if (stat && stat.count >= 2) reasons.push("Made " + stat.count + " times");
    if (overlap > 0) reasons.push("Shares ingredients with your plan");
    if ((breakfastLunch.get(recipe.category) ?? 0) >= 2) reasons.push("Part of your " + recipe.category.toLowerCase() + " rotation");
    const score = (availability.ready ? 9 : -availability.missing.length) + (favorite ? (age >= 7 ? 7 : 2) : 0)
      + Math.min(stat?.count ?? 0, 5) + (lovedRecently ? 3 * Math.min(stat?.loved ?? 0, 3) : 0) - (stat?.passed ?? 0) * 6
      + Math.min(overlap, 4) * 2 + Math.min(breakfastLunch.get(recipe.category) ?? 0, 3) - (used ? 6 : 0)
      - (variety && age <= 14 ? 15 : 0) - (variety && used ? 12 : 0);
    return { recipe, reasons, score };
  }).sort((a, b) => b.score - a.score || a.recipe.name.localeCompare(b.recipe.name) || a.recipe.id.localeCompare(b.recipe.id));
}
