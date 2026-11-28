import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Recipe } from "../data/recipes";
import type { Ingredient } from "../types";
import { useKitchen } from "./KitchenContext";
import { useRecipes } from "./RecipeContext";
import { groceryNeeds, ingredientKey, mealRequirements, type Feedback, type MadeMeal, type PlanCategory, type PlannedMeal } from "../utils/weeklyKitchen";

const STORAGE_KEY = "mickie-cafe-weekly-kitchen-v1";

interface WeeklyState {
  weekStartedAt: string;
  meals: PlannedMeal[];
  history: MadeMeal[];
}

interface PlanInput {
  recipe: Recipe;
  sides?: Recipe[];
  category?: PlanCategory;
  servings?: number;
}

interface CompletionInput {
  recipe: Recipe;
  planId?: string;
  sides?: Recipe[];
  servings: number;
  feedback?: Feedback;
  note?: string;
  favorite: boolean;
  depletedIds: string[];
  restock: boolean;
}

interface WeeklyKitchen extends WeeklyState {
  addMeals: (meals: PlanInput[]) => void;
  updateMeal: (id: string, updates: Partial<Pick<PlannedMeal, "servings" | "category">>) => void;
  updateQuickIngredients: (id: string, names: string[]) => void;
  replaceMeal: (id: string, recipe: Recipe, sides?: Recipe[]) => void;
  removeMeal: (id: string) => void;
  confirmGroceries: (mealIds: string[], includeInStock?: string[], pantryIds?: string[]) => number;
  completeMeal: (input: CompletionInput) => string | undefined;
  undoCompletion: (id: string) => void;
  startWeek: (removeIds: string[], includeInStock?: string[], staples?: string[]) => number;
}

const WeeklyContext = createContext<WeeklyKitchen | undefined>(undefined);

function loadWeek(): WeeklyState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (Array.isArray(saved?.meals) && Array.isArray(saved?.history) && typeof saved.weekStartedAt === "string") return saved;
  } catch {
    // Start a fresh plan if browser storage is unavailable.
  }
  return { weekStartedAt: new Date().toISOString(), meals: [], history: [] };
}

export function WeeklyKitchenProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(loadWeek);
  const { ingredients, groceryItems, rotationSelection, updateGroceries, recordDepletion, undoDepletion } = useKitchen();
  const { recipes, updateRecipe } = useRecipes();

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {
      // The plan remains usable for this session.
    }
  }, [state]);

  function addMeals(inputs: PlanInput[]) {
    const timestamp = new Date().toISOString();
    const meals = inputs.map(({ recipe, sides = [], category = recipe.category, servings = recipe.servings ?? 1 }) =>
      ({ id: crypto.randomUUID(), recipe, sides, category, servings, addedAt: timestamp })
    );
    setState((previous) => ({ ...previous, meals: [...previous.meals, ...meals] }));
  }

  function savePlannedMeal(revised: PlannedMeal) {
    const { id } = revised;
    setState((previous) => ({ ...previous, meals: previous.meals.map((meal) => meal.id === id ? revised : meal) }));
    const listed = groceryItems.filter((item) => item.plannedNeeds?.some((need) => need.mealId === id));
    if (listed.length) {
      const extras = listed.filter((item) => item.plannedNeeds?.some((need) => need.mealId === id && need.force))
        .map((item) => id + ":" + ingredientKey(item.name));
      updateGroceries(groceryNeeds([revised], ingredients, extras), [id]);
    }
  }

  function updateMeal(id: string, updates: Partial<Pick<PlannedMeal, "servings" | "category">>) {
    const existing = state.meals.find((meal) => meal.id === id && !meal.completionId);
    if (existing) savePlannedMeal({ ...existing, ...updates });
  }

  function updateQuickIngredients(id: string, names: string[]) {
    const meal = state.meals.find((entry) => entry.id === id && !entry.completionId && entry.recipe.offMenu);
    if (meal) savePlannedMeal({ ...meal, recipe: { ...meal.recipe, ingredients: names.map((name) => [name]) } });
  }

  function replaceMeal(id: string, recipe: Recipe, sides: Recipe[] = []) {
    setState((previous) => ({ ...previous, meals: previous.meals.map((meal) =>
      meal.id === id && !meal.completionId ? { ...meal, recipe, sides, servings: recipe.servings ?? 1 } : meal
    ) }));
    updateGroceries([], [id]);
  }

  function removeMeal(id: string) {
    setState((previous) => ({ ...previous, meals: previous.meals.filter((meal) => meal.id !== id || meal.completionId) }));
    updateGroceries([], [id]);
  }

  function selectedPantryItems(ids: string[], stock: Ingredient[]) {
    return stock.filter((item) => ids.includes(item.id) && !item.inStock && (item.group === "staples" || rotationSelection.includes(item.id)))
      .map(({ name, id }) => ({ name, ingredientId: id }));
  }

  function confirmGroceries(ids: string[], includeInStock?: string[], pantryIds: string[] = []) {
    const extras = includeInStock ?? groceryItems.flatMap((item) => (item.plannedNeeds ?? [])
      .filter((need) => need.force)
      .map((need) => need.mealId + ":" + ingredientKey(item.name)));
    const additions = [...groceryNeeds(state.meals.filter((meal) => ids.includes(meal.id)), ingredients, extras), ...selectedPantryItems(pantryIds, ingredients)];
    updateGroceries(additions, ids);
    return new Set(additions.map((item) => ingredientKey(item.name))).size;
  }

  function completeMeal(input: CompletionInput) {
    const plan = state.meals.find((meal) => meal.id === input.planId && !meal.completionId)
      ?? (!input.planId ? state.meals.find((meal) => !meal.completionId && meal.recipe.id === input.recipe.id) : undefined);
    if (input.planId && !plan) return;
    const eligible = new Set(mealRequirements(plan ?? {
      recipe: input.recipe, sides: input.sides ?? [], id: "", servings: input.servings, category: input.recipe.category, addedAt: "",
    }, ingredients).filter((item) => item.available).map((item) => item.ingredientId));
    const depleted = ingredients.filter((item) => input.depletedIds.includes(item.id) && eligible.has(item.id));
    const id = crypto.randomUUID();
    const clearedNeeds = groceryItems.flatMap((item) => (item.plannedNeeds ?? []).filter((need) => plan && need.mealId === plan.id)
      .map((plannedNeed) => ({ name: item.name, ingredientId: item.ingredientId, plannedNeed })));
    const event: MadeMeal = {
      id, recipe: input.recipe, recipeId: input.recipe.id, plannedMealId: plan?.id, category: plan?.category ?? input.recipe.category, date: new Date().toISOString(),
      servings: input.servings, feedback: input.feedback, note: input.note?.trim(), favorite: input.favorite, clearedNeeds,
    };
    setState((previous) => ({
      ...previous, history: [event, ...previous.history],
      meals: previous.meals.map((meal) => meal.id === plan?.id ? { ...meal, completionId: id } : meal),
    }));
    recordDepletion(depleted.map((item) => item.id), id);
    updateGroceries(input.restock ? depleted.map(({ name, id: ingredientId }) => ({ name, ingredientId, depletionId: id })) : [], plan ? [plan.id] : []);
    if (input.favorite && recipes.some((recipe) => recipe.id === input.recipe.id && !recipe.favorite)) updateRecipe(input.recipe.id, { favorite: true });
    return id;
  }

  function undoCompletion(id: string) {
    const completion = state.history.find((entry) => entry.id === id);
    if (!completion) return;
    setState((previous) => ({
      ...previous, history: previous.history.filter((entry) => entry.id !== id),
      meals: previous.meals.map((meal) => meal.completionId === id ? { ...meal, completionId: undefined } : meal),
    }));
    undoDepletion(id);
    updateGroceries(completion.clearedNeeds ?? [], completion.plannedMealId ? [completion.plannedMealId] : [], id);
  }

  function startWeek(removeIds: string[], includeInStock: string[] = [], pantryIds: string[] = []) {
    const keep = state.meals.filter((meal) => !meal.completionId && !removeIds.includes(meal.id));
    const additions = [...groceryNeeds(keep, ingredients, includeInStock), ...selectedPantryItems(pantryIds, ingredients)];
    const now = new Date().toISOString();
    setState((previous) => ({
      ...previous, weekStartedAt: now,
      meals: previous.meals.filter((meal) => meal.completionId || !removeIds.includes(meal.id)),
    }));
    updateGroceries(additions, [...keep.map((meal) => meal.id), ...removeIds]);
    return new Set(additions.map((item) => ingredientKey(item.name))).size;
  }

  return (
    <WeeklyContext.Provider value={{ ...state, addMeals, updateMeal, updateQuickIngredients, replaceMeal, removeMeal, confirmGroceries, completeMeal, undoCompletion, startWeek }}>
      {children}
    </WeeklyContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components -- Keep the public hook with its provider.
export function useWeeklyKitchen() {
  const context = useContext(WeeklyContext);
  if (!context) throw new Error("useWeeklyKitchen requires WeeklyKitchenProvider");
  return context;
}
