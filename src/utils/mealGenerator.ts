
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
} from "./recipeAvailability";

import type {
  Recipe,
  MealCategory,
  EffortLevel,
} from "../data/recipes";

import type { Ingredient } from "../types";

export type MealVibe =
  | "any"
  | "comfort"
  | "fancy"
  | "lazy"
  | "protein"
  | "fresh"
  | "one-pan";

export type GenerationSource =
  | "any"
  | "saved"
  | "new";

export interface GeneratorOptions {
  templateId: string;
  category: MealCategory | "Any";
  effort: EffortLevel | "Any";
  preferredIngredient: string;
  servings: number;
  onlyInStock: boolean;
  vibe?: MealVibe;
  source?: GenerationSource;
}

interface SelectedFood {
  label: string;
  option: MealOption;
  name: string;
  available: boolean;
}

interface Candidate {
  recipe: Omit<Recipe, "id">;
  missing: number;
  historyKey: string;
  preferenceScore: number;
}

const allTemplates = [
  ...mealTemplates,
  ...extraMealTemplates,
];

const HISTORY_KEY = "mickie-cafe-meal-history";

const ingredientAliases: Record<string, string[]> = {
  "steak portions": [
    "fresh steak",
    "steak",
    "frozen steak",
  ],
  "salmon portions": [
    "salmon",
    "frozen salmon",
  ],
  "chicken portions": [
    "chicken",
    "frozen chicken",
  ],
  "slicing tomatoes": [
    "tomatoes",
  ],
  "shredded cheddar": [
    "cheddar",
    "cheddar cheese",
  ],
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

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
  const name = normalize(option.name);

  return [
    name,
    ...(option.aliases ?? []).map(normalize),
    ...(ingredientAliases[name] ?? []),
  ];
}

function findIngredient(
  option: MealOption,
  inventory: Ingredient[]
) {
  const names = getNames(option);

  const matches = inventory.filter(
    (item) => names.includes(normalize(item.name))
  );

  return (
    matches.find((item) => item.inStock) ??
    matches[0]
  );
}

function isAvailable(
  option: MealOption,
  inventory: Ingredient[]
) {
  return Boolean(
    findIngredient(option, inventory)?.inStock
  );
}

function matchesPreferred(
  option: MealOption,
  preferred: string
) {
  if (!preferred.trim()) return true;

  const query = normalize(preferred);

  return getNames(option).some(
    (name) => name.includes(query)
  );
}

function formatQuantity(
  option: MealOption,
  servings: number
) {
  const amount =
    Math.round(option.amount * servings * 100) / 100;

  return `${amount} ${option.unit}`;
}

// =====================================
// MOOD FILTERING
// =====================================

function matchesVibe(
  recipe: Omit<Recipe, "id">,
  vibe: MealVibe = "any"
) {
  if (vibe === "any") return true;

  const ingredientText = recipe.ingredients
    .flat()
    .join(" ")
    .toLowerCase();

  const name = recipe.name.toLowerCase();

  const text = `${name} ${ingredientText}`;

  switch (vibe) {
    case "comfort":
      return /pasta|gnocchi|potato|cheddar|alfredo|ravioli|melt|quesadilla|pizza/.test(
        text
      );

    case "fancy":
      return /salmon|ricotta|mozzarella|feta|balsamic|caprese|pesto|ciabatta/.test(
        text
      );

    case "lazy":
      return (
        recipe.effort === "No thinking" ||
        (
          recipe.cookingTime !== undefined &&
          recipe.cookingTime <= 10
        )
      );

    case "protein":
      return /steak|salmon|tuna|tofu|sausage|kielbasa|chicken|ham|chickpeas|black beans|eggs|cottage cheese|greek yogurt/.test(
        ingredientText
      );

    case "fresh":
      return /cucumber|arugula|strawberr|blueberr|avocado|spinach|tomato|salad/.test(
        text
      );

    case "one-pan":
      return /one.pan|sheet.pan|skillet|hash|melt|quesadilla/.test(
        name
      );

    default:
      return true;
  }
}

// =====================================
// SELECT TEMPLATE INGREDIENTS
// =====================================

function selectFoods(
  template: MealTemplate,
  inventory: Ingredient[],
  options: GeneratorOptions
): SelectedFood[] | null {
  const preferred = options.preferredIngredient.trim();

  const preferredSlots = template.slots
    .map((slot, index) => ({
      index,
      matches: slot.options.some(
        (option) =>
          matchesPreferred(option, preferred) &&
          (
            !options.onlyInStock ||
            isAvailable(option, inventory)
          )
      ),
    }))
    .filter((slot) => slot.matches);

  if (preferred && preferredSlots.length === 0) {
    return null;
  }

  const forcedSlot = preferred
    ? randomItem(preferredSlots).index
    : -1;

  function search(
    index: number,
    selected: SelectedFood[]
  ): SelectedFood[] | null {
    if (index >= template.slots.length) {
      return selected;
    }

    const slot = template.slots[index];

    let availableOptions = slot.options.filter(
      (option) => {
        const match = findIngredient(option, inventory);
        const name = match?.name ?? option.name;

        return !selected.some(
          (food) =>
            normalize(food.name) === normalize(name)
        );
      }
    );

    if (index === forcedSlot) {
      availableOptions = availableOptions.filter(
        (option) =>
          matchesPreferred(option, preferred)
      );
    }

    if (options.onlyInStock) {
      availableOptions = availableOptions.filter(
        (option) => isAvailable(option, inventory)
      );
    }

    const orderedOptions = shuffle(
      availableOptions
    ).sort(
      (a, b) =>
        Number(isAvailable(b, inventory)) -
        Number(isAvailable(a, inventory))
    );

    for (const option of orderedOptions) {
      const match = findIngredient(
        option,
        inventory
      );

      const available = Boolean(match?.inStock);

      if (
        slot.optional &&
        !available &&
        index !== forcedSlot
      ) {
        continue;
      }

      const result = search(index + 1, [
        ...selected,
        {
          label: slot.label,
          option,
          name: match?.name ?? option.name,
          available,
        },
      ]);

      if (result) return result;
    }

    if (
      slot.optional &&
      index !== forcedSlot
    ) {
      return search(index + 1, selected);
    }

    return null;
  }

  return search(0, []);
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
    cookingTime: template.cookingTime,
    servings: options.servings,
    favorite: false,
    imageUrl: "",
    sourceUrl: "",
  };
}

// =====================================
// MAIN GENERATOR
// =====================================

function getPreferenceScore(
  recipe: Omit<Recipe, "id">,
  options: GeneratorOptions
): number {
  let score = 0;

  if (
    options.vibe &&
    options.vibe !== "any" &&
    matchesVibe(recipe, options.vibe)
  ) {
    score += 5;
  }

  if (
    options.effort !== "Any" &&
    recipe.effort === options.effort
  ) {
    score += 3;
  }

  return score;
}


export function generateMeal(
  inventory: Ingredient[],
  options: GeneratorOptions,
  savedRecipes: Recipe[] = []
): Omit<Recipe, "id"> | null {
  const candidates: Candidate[] = [];

  const source = options.source ?? "any";

  // =====================================
  // GENERATE NEW MEALS
  // =====================================

  if (source !== "saved") {
    for (const template of allTemplates) {
      if (
        options.category !== "Any" &&
        template.category !== options.category
      ) {
        continue;
      }

      if (
        options.templateId !== "any" &&
        template.id !== options.templateId
      ) {
        continue;
      }

      const selected = selectFoods(
        template,
        inventory,
        options
      );

      if (!selected) continue;

      const recipe = createRecipe(
        template,
        selected,
        options
      );

      candidates.push({
        recipe,

        missing: selected.filter(
          (food) => !food.available
        ).length,

        historyKey: normalize(recipe.name),

        preferenceScore: getPreferenceScore(
          recipe,
          options
        ),
      });
    }
  }

  // =====================================
  // SEARCH THE EXISTING CAFE MENU
  // =====================================

  if (
    source !== "new" &&
    options.templateId === "any"
  ) {
    for (const recipe of savedRecipes) {
      if (
        options.category !== "Any" &&
        recipe.category !== options.category
      ) {
        continue;
      }

      const preferred = normalize(
        options.preferredIngredient
      );

      if (
        preferred &&
        !recipe.ingredients
          .flat()
          .some((name) =>
            normalize(name).includes(preferred)
          )
      ) {
        continue;
      }

      const availability = getRecipeAvailability(
        recipe,
        inventory
      );

      if (
        options.onlyInStock &&
        !availability.ready
      ) {
        continue;
      }

      const { id: _id, ...recipeWithoutId } = recipe;

      candidates.push({
        recipe: recipeWithoutId,

        missing: availability.missing.length,

        historyKey: normalize(recipe.name),

        preferenceScore: getPreferenceScore(
          recipe,
          options
        ),
      });
    }
  }

  // =====================================
  // NO ELIGIBLE MEALS
  // =====================================

  if (candidates.length === 0) {
    return null;
  }

  // =====================================
  // REMOVE DUPLICATE SUGGESTIONS
  // =====================================

  const uniqueCandidates = Array.from(
    new Map(
      candidates.map((candidate) => [
        candidate.historyKey,
        candidate,
      ])
    ).values()
  );

  // =====================================
  // SCORE AVAILABLE MEALS
  // =====================================

  const history = getHistory();

  const ranked = uniqueCandidates.map(
    (candidate) => {
      let score = candidate.preferenceScore;

      // Prefer meals we already have ingredients for.
      score -= candidate.missing * 4;

      // Avoid repeating recent suggestions.
      const historyIndex = history.indexOf(
        candidate.historyKey
      );

      if (historyIndex !== -1) {
        score -= 12 - historyIndex;
      }

      // Keep a little variety.
      score += Math.random() * 2;

      return {
        ...candidate,
        score,
      };
    }
  );

  ranked.sort((a, b) => b.score - a.score);

  const selected = ranked[0];

  rememberMeal(selected.historyKey);

  return selected.recipe;
}
