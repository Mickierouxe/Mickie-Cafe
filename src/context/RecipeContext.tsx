
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import type { ReactNode } from "react";
import { recipes as initialRecipes } from "../data/recipes";
import type { Recipe } from "../data/recipes";

interface RecipeContextType {
  recipes: Recipe[];
  addRecipe: (recipe: Omit<Recipe, "id">) => void;
  updateRecipe: (id: string, values: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;
  toggleFavorite: (id: string) => void;
}

const RecipeContext = createContext<RecipeContextType | undefined>(
  undefined
);

export function RecipeProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    try {
      const saved = localStorage.getItem("mickie-cafe-recipes");

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fall back to the original recipes.
    }

    return initialRecipes;
  });

  useEffect(() => {
    localStorage.setItem(
      "mickie-cafe-recipes",
      JSON.stringify(recipes)
    );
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
