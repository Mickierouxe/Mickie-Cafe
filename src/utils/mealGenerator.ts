import {
  mealTemplates,
  type MealTemplate,
  type MealOption,
} from "../data/mealTemplates";

import {
  extraMealTemplates,
} from "../data/extraMealTemplates";

import {
  getRecipeAvailability,
  ingredientNames,
  matchingIngredients,
  normalizeIngredient,
} from "./recipeAvailability";

import type {
  Recipe,
  MealCategory,
} from "../data/recipes";

import type { Ingredient } from "../types";

import { cravings, metadata, type Craving } from "../data/mealMetadata";
import { cafeSidePairings, foodStyles, type FoodStyle } from "../data/householdRecipes";
import { mealRequirements, type PlannedMeal } from "./weeklyKitchen";
import { recipeLinkKey } from "./recipeImport";

export type GenerationSource =
  | "any"
  | "saved"
  | "links"
  | "new";

export interface GeneratorOptions {
  templateId: string;
  category: MealCategory | "Any";
  effort: "Any" | "quick" | "moderate" | "minimal";
  preferredIngredient: string;
  servings: number;
  onlyInStock: boolean;
  craving: Craving;
  source: GenerationSource;
  foodStyle?: FoodStyle;
  includeSides?: boolean;
}

interface SelectedFood {
  label: string;
  slotIndex: number;
  option: MealOption;
  name: string;
  available: boolean;
}

export interface MealSuggestion {
  recipe: Omit<Recipe, "id">;
  savedId?: string;
  plannedMealId?: string;
  template?: MealTemplate;
  foods?: SelectedFood[];
  notices: string[];
  sides: Recipe[];
}

interface Candidate extends MealSuggestion {
  missing: number;
  key: string;
  family: string;
}

export const allTemplates = [...mealTemplates, ...extraMealTemplates];

export function defaultGeneratorOptions(): GeneratorOptions {
  const hour = new Date().getHours();
  return {
    templateId: "any",
    category: hour < 11 ? "Breakfast" : hour < 16 ? "Lunch" : "Dinner",
    effort: "Any",
    preferredIngredient: "",
    servings: 2,
    onlyInStock: true,
    craving: "any",
    source: "any",
    includeSides: true,
  };
}

const HISTORY_KEY = "mickie-cafe-meal-history";

const normalize = normalizeIngredient;

function randomItem<T>(items: T[]): T {
  return items[
    Math.floor(Math.random() * items.length)
  ];
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [
      result[j],
      result[i],
    ];
  }

  return result;
}

// =====================================
// MEAL HISTORY
// =====================================

function getHistory(): string[] {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);

    if (!stored) return [];

    const parsed = JSON.parse(stored);

    return Array.isArray(parsed)
      ? parsed.filter(
          (item) => typeof item === "string"
        )
      : [];
  } catch {
    return [];
  }
}

function rememberMeal(key: string) {
  const history = getHistory().filter(
    (item) => item !== key
  );

  try {
    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(
        [key, ...history].slice(0, 10)
      )
    );
  } catch {
    // Generation still works if storage is unavailable.
  }
}

export function clearMealHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Nothing to clear.
  }
}

// =====================================
// INGREDIENT MATCHING
// =====================================

function getNames(option: MealOption) {
  return [option.name, ...(option.aliases ?? [])].flatMap(ingredientNames);
}

function findIngredient(
  option: MealOption,
  inventory: Ingredient[]
) {
  const matches = matchingIngredients(getNames(option), inventory);

  return (
    matches.find((item) => item.inStock) ??
    matches[0]
  );
}

function matchesPreferred(
  option: MealOption,
  preferred: string
) {
  if (!preferred.trim()) return false;

  const query = normalize(preferred);

  return getNames(option).some(
    (name) => name === query || (" " + name + " ").includes(" " + query + " ") ||
      (" " + name + " ").includes(" " + query + "s ")
  );
}

function formatQuantity(
  option: MealOption,
  servings: number
) {
  const amount =
    Math.round(option.amount * servings * 100) / 100;

  return [amount, option.unit].filter((part) => part !== "").join(" ");
}

function selectFoods(
  template: MealTemplate,
  inventory: Ingredient[],
  options: GeneratorOptions
): SelectedFood[] | null {
  const preferred = options.preferredIngredient.trim();

  const choices = template.slots.map((slot) =>
    shuffle(slot.options.map((option) => {
      const item = findIngredient(option, inventory);
      return { option, name: item?.name ?? option.name, available: Boolean(item?.inStock) };
    })).sort((a, b) => Number(b.available) - Number(a.available))
  );

  function search(index: number, selected: SelectedFood[], hasPreferred: boolean): SelectedFood[] | null {
    if (index === choices.length) return hasPreferred ? selected : null;

    const slot = template.slots[index];
    for (const food of choices[index]) {
      const requested = Boolean(preferred) && (
        matchesPreferred(food.option, preferred) || matchesPreferred({ ...food.option, name: food.name }, preferred)
      );
      if (options.onlyInStock && !food.available) continue;
      if (slot.optional && !food.available && !requested) continue;
      if (selected.some((entry) => normalize(entry.name) === normalize(food.name))) continue;
      const result = search(index + 1, [
        ...selected,
        { ...food, label: slot.label, slotIndex: index },
      ], hasPreferred || requested);
      if (result) return result;
    }
    return slot.optional ? search(index + 1, selected, hasPreferred) : null;
  }

  return search(0, [], !preferred);
}

// =====================================
// RECIPE CREATION
// =====================================

const descriptions = [
  "The fridge gods have spoken.",
  "Look at us using the groceries we bought.",
  "A delicious little situation.",
  "We are romanticizing dinner today.",
  "Minimal existential dread. Maximum deliciousness.",
  "Apparently we do have food at home.",
  "An excellent alternative to ordering takeout.",
];

function createRecipe(
  template: MealTemplate,
  selected: SelectedFood[],
  options: GeneratorOptions
): Omit<Recipe, "id"> {
  const protein = selected.find(
    (food) => food.label.toLowerCase() === "protein"
  );

  const name = protein
    ? `${protein.name} ${template.name}`
    : template.name;

  const preparation = [
    ...new Set(
      selected
        .map((food) => food.option.preparation)
        .filter(Boolean)
    ),
  ].join("\n");

  const instructions = template.instructions
    .map((instruction) =>
      instruction.replace(
        "{preparation}",
        preparation
      )
    )
    .filter((instruction) => instruction.trim())
    .map(
      (instruction, index) =>
        `${index + 1}. ${instruction}`
    )
    .join("\n\n");

  return {
    name,
    category: template.category,
    section: "Fridge Roulette Creations",
    description: randomItem(descriptions),
    ingredients: selected.map(
      (food) => [food.name]
    ),
    quantities: selected.map(
      (food) =>
        formatQuantity(
          food.option,
          options.servings
        )
    ),
    instructions,
    effort: template.effort,
    templateId: template.id,
    cookingTime: template.cookingTime,
    servings: options.servings,
    favorite: false,
    imageUrl: "",
    sourceUrl: "",
  };
}


export function getCompatibleSides(recipe: Pick<Recipe, "sideIds">, recipes: Recipe[], inventory: Ingredient[], onlyInStock: boolean) {
  const choices = (recipe.sideIds ?? []).flatMap((id) => {
    const side = recipes.find((item) => item.id === id && item.role === "side");
    if (!side) return [];
    const availability = getRecipeAvailability(side, inventory);
    if (onlyInStock && !availability.ready) return [];
    return [{ side, missing: availability.missing.length }];
  }).sort((a, b) => a.missing - b.missing);

  const selected: Recipe[] = [];
  for (const { side } of choices) {
    if (selected.some((entry) => entry.sideKind === side.sideKind)) continue;
    selected.push(side);
    if (selected.length === 2) break;
  }
  return selected;
}

export function getMealPool(inventory: Ingredient[], options: GeneratorOptions, recipes: Recipe[], planned: PlannedMeal[] = []) {
  const candidates: Candidate[] = [];
  let inScope = 0;
  let withIngredient = 0;

  function add(recipe: Omit<Recipe, "id">, id: string, missing: number, details: Partial<MealSuggestion>) {
    const facts = metadata[recipe.templateId ?? id];
    const notices = [];
    if (options.craving !== "any" && !facts?.tags.includes(options.craving)) {
      notices.push("Craving match unavailable for this pick: " + cravings[options.craving].toLowerCase() + ".");
    }
    const time = recipe.cookingTime ?? facts?.minutes;
    const effortMatches = options.effort === "Any" || (options.effort === "minimal"
      ? (recipe.minimalCookware ?? facts?.minimal)
      : time !== undefined && time <= (options.effort === "quick" ? 10 : 25));
    if (!effortMatches) {
      notices.push(options.effort === "minimal"
        ? "Minimal cookware isn't confirmed for this meal."
        : time === undefined
          ? "This recipe has no recorded cooking time."
          : "This meal takes " + time + " minutes, longer than your effort preference.");
    }
    const sideIds = recipe.sideIds ?? cafeSidePairings[recipe.templateId ?? id];
    candidates.push({
      ...details, recipe, missing, notices,
      sides: details.sides ?? (options.includeSides !== false && sideIds?.length
        ? getCompatibleSides({ sideIds }, recipes, inventory, options.onlyInStock)
        : []),
      key: normalize(recipe.name),
      family: facts?.family ?? id,
    });
  }

  const requested = options.preferredIngredient.trim();
  const preferredIds = new Set<string>();
  for (const plan of planned) {
    const { recipe, sides } = plan;
    if (plan.completionId || recipe.role === "side") continue;
    const mealType = plan.category === "Snack" || plan.category === "Meal prep" ? recipe.category : plan.category;
    if (options.category !== "Any" && mealType !== options.category) continue;
    if (options.foodStyle && recipe.foodStyle !== options.foodStyle) continue;
    const saved = recipes.some((entry) => entry.id === recipe.id);
    if ((options.source === "new" && saved) || (options.source === "saved" && !saved)) continue;
    if (options.source === "links" && !recipeLinkKey(recipe.sourceUrl ?? "")) continue;
    if (options.templateId !== "any" && recipe.templateId !== options.templateId) continue;
    const required = mealRequirements({ ...plan, sides: options.includeSides === false ? [] : sides }, inventory);
    if (!required.length || required.some((item) => !item.available)) continue;
    if (requested && !required.some((item) => matchesPreferred({ name: item.name, amount: 0, unit: "" }, requested))) continue;
    inScope++;
    withIngredient++;
    preferredIds.add(recipe.id);
    const mainRequirements = required.filter((item) => !item.dish);
    add({ ...recipe, category: mealType, servings: plan.servings, quantities: mainRequirements.map((item) => item.quantity ?? "") }, recipe.id, 0, {
      savedId: saved ? recipe.id : undefined,
      plannedMealId: plan.id,
      sides: options.includeSides === false ? [] : sides,
    });
  }

  if (options.source !== "new" && options.templateId === "any") {
    for (const recipe of recipes) {
      if (recipe.role === "side" || preferredIds.has(recipe.id)) continue;
      if (options.foodStyle && recipe.foodStyle !== options.foodStyle) continue;
      if (options.source === "links" && !recipeLinkKey(recipe.sourceUrl ?? "")) continue;
      const linkOnly = recipe.ingredients.length === 0 && Boolean(recipeLinkKey(recipe.sourceUrl ?? ""));
      if (linkOnly && options.source !== "links") continue;
      if (options.category !== "Any" && recipe.category !== options.category) continue;
      inScope++;
      if (requested && !recipe.ingredients.flat().some((name) =>
        matchesPreferred({ name, amount: 0, unit: "" }, requested))) continue;
      withIngredient++;
      const availability = getRecipeAvailability(recipe, inventory);
      if (options.onlyInStock && !availability.ready) continue;
      if (requested && options.onlyInStock && !availability.requirements.some(({ available, name }) =>
        available && matchesPreferred({ name, amount: 0, unit: "" }, requested))) continue;
      const { id, ...saved } = recipe;
      add(saved, id, linkOnly ? Number.POSITIVE_INFINITY : availability.missing.length, { savedId: id });
    }
  }

  if (!options.foodStyle && options.source !== "saved" && options.source !== "links") {
    for (const template of allTemplates) {
      if (options.category !== "Any" && template.category !== options.category) continue;
      if (options.templateId !== "any" && template.id !== options.templateId) continue;
      inScope++;
      const foods = selectFoods(template, inventory, options);
      if (foods || (requested && options.onlyInStock && selectFoods(template, inventory, { ...options, onlyInStock: false }))) {
        withIngredient++;
      }
      if (!foods) continue;
      const recipe = createRecipe(template, foods, options);
      if (candidates.some(({ key }) => key === normalize(recipe.name))) continue;
      add(recipe, template.id, foods.filter(({ available }) => !available).length, { template, foods });
    }
  }

  const error = !inScope
    ? options.source === "links"
      ? "No linked recipes for this meal type. Add recipe links under Pinterest Made Me Do It."
      : options.foodStyle
        ? "No " + foodStyles[options.foodStyle] + " meals match this meal type and recipe source."
        : "There are no meals for this meal type and recipe source."
    : requested && !withIngredient
      ? "None of these meals use " + requested + ". Try another ingredient or meal type."
      : "The stash is short on ingredients for these meals. Try another meal type or allow missing ingredients.";
  return { candidates, error };
}

export function chooseMeal(candidates: Candidate[]): MealSuggestion | null {
  if (!candidates.length) return null;
  const history = getHistory();
  const historyIndex = ({ key, family, plannedMealId }: Candidate) => history.findIndex((entry) => {
    const [lastFamily, lastKey, , lastPlanId] = entry.split("|");
    return plannedMealId ? plannedMealId === lastPlanId : entry === key || lastFamily === family || lastKey === key;
  });
  const fresh = candidates.filter((candidate) => historyIndex(candidate) < 0);
  const readyPlans = candidates.filter((candidate) => candidate.plannedMealId);
  const fewestMismatches = Math.min(...fresh.map((candidate) => candidate.notices.length));
  const freshPlans = fresh.filter((candidate) => candidate.plannedMealId && candidate.notices.length === fewestMismatches);
  const matchingFresh = fresh.filter((candidate) => candidate.notices.length === fewestMismatches);
  // Keep the first roll useful and let rerolls surface fresh ideas.
  const pool = freshPlans.length ? freshPlans : matchingFresh.length ? matchingFresh : readyPlans.length ? readyPlans : candidates;
  const categories = [...new Set(pool.map(({ recipe }) => recipe.category))];
  const lastServed = (category: MealCategory) => {
    const index = history.findIndex((entry) => entry.split("|")[2] === category);
    return index < 0 ? history.length : index;
  };
  const category = shuffle(categories).sort((a, b) => lastServed(b) - lastServed(a))[0];
  const ranked = shuffle(pool.filter((candidate) => candidate.recipe.category === category));
  ranked.sort((a, b) => fresh.length
    ? a.notices.length - b.notices.length || a.missing - b.missing
    : historyIndex(b) - historyIndex(a));
  const selected = ranked[0];
  rememberMeal([selected.family, selected.key, selected.recipe.category, selected.plannedMealId].join("|"));
  return selected;
}

export function getMealSwaps(suggestion: MealSuggestion, index: number, inventory: Ingredient[], options: GeneratorOptions) {
  const { template, foods } = suggestion;
  if (!template || !foods) return [];
  const current = foods[index];
  if (options.preferredIngredient.trim() && (
    matchesPreferred(current.option, options.preferredIngredient) ||
    matchesPreferred({ ...current.option, name: current.name }, options.preferredIngredient)
  )) return [];
  return template.slots[current.slotIndex].options.flatMap((option) => {
    const item = findIngredient(option, inventory);
    const name = item?.name ?? option.name;
    const available = Boolean(item?.inStock);
    if (foods.some((food) => normalize(food.name) === normalize(name))) return [];
    if (options.onlyInStock && !available) return [];
    return [{ ...current, option, name, available }];
  }).sort((a, b) => Number(b.available) - Number(a.available));
}

export function swapMealIngredient(suggestion: MealSuggestion, index: number, replacement: SelectedFood, options: GeneratorOptions): MealSuggestion {
  const { template, foods } = suggestion;
  if (!template || !foods) return suggestion;
  const updated = foods.map((food, position) => position === index ? replacement : food);
  return {
    ...suggestion,
    foods: updated,
    recipe: {
      ...createRecipe(template, updated, { ...options, servings: suggestion.recipe.servings ?? options.servings }),
      description: suggestion.recipe.description,
    },
  };
}
