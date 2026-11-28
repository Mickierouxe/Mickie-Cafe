
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import type { ReactNode } from "react";
import { recipes as initialRecipes, newCafeRecipes } from "../data/recipes";
import { householdRecipes } from "../data/householdRecipes";
import type { Recipe } from "../data/recipes";

interface RecipeContextType {
  recipes: Recipe[];
  addRecipe: (recipe: Omit<Recipe, "id">) => void;
  updateRecipe: (id: string, values: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;
  toggleFavorite: (id: string) => void;
}

const RECIPE_STORAGE_KEY = "mickie-cafe-recipes";
const RELEASE_CATALOGS = [
  { key: "mickie-cafe-catalog-cafe-specials", recipes: newCafeRecipes },
  { key: "mickie-cafe-catalog-household-v1", recipes: householdRecipes },
];

const RecipeContext = createContext<RecipeContextType | undefined>(
  undefined
);

export function RecipeProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    try {
      const saved = localStorage.getItem(RECIPE_STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const ids = new Set(parsed.map((recipe: Recipe) => recipe.id));
          const additions = RELEASE_CATALOGS.flatMap(({ key, recipes }) =>
            localStorage.getItem(key) ? [] : recipes.filter((recipe) => !ids.has(recipe.id))
          );
          return [...parsed, ...additions];
        }
      }
    } catch {
      // Fall back to the original recipes.
    }

    return [...initialRecipes, ...RELEASE_CATALOGS.flatMap(({ recipes }) => recipes)];
  });

  useEffect(() => {
    localStorage.setItem(
      RECIPE_STORAGE_KEY,
      JSON.stringify(recipes)
    );
    RELEASE_CATALOGS.forEach(({ key }) => localStorage.setItem(key, "1"));
  }, [recipes]);

  function addRecipe(recipe: Omit<Recipe, "id">) {
    setRecipes((previous) => [
      ...previous,
      {
        ...recipe,
        id: crypto.randomUUID(),
      },
    ]);
  }

  function updateRecipe(id: string, values: Partial<Recipe>) {
    setRecipes((previous) =>
      previous.map((recipe) =>
        recipe.id === id
          ? { ...recipe, ...values, id }
          : recipe
      )
    );
  }

  function deleteRecipe(id: string) {
    setRecipes((previous) =>
      previous.filter((recipe) => recipe.id !== id)
    );
  }

  function toggleFavorite(id: string) {
    setRecipes((previous) =>
      previous.map((recipe) =>
        recipe.id === id
          ? { ...recipe, favorite: !recipe.favorite }
          : recipe
      )
    );
  }

  return (
    <RecipeContext.Provider
      value={{
        recipes,
        addRecipe,
        updateRecipe,
        deleteRecipe,
        toggleFavorite,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipes() {
  const context = useContext(RecipeContext);

  if (!context) {
    throw new Error("useRecipes must be used inside RecipeProvider");
  }

  return context;
}
