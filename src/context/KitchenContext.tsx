
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import type { ReactNode } from "react";
import type { Ingredient, GroceryItem } from "../types";
import { convenienceIngredients, initialIngredients } from "../data/ingredients";

import { withHaulInStock } from "../utils/groceryHaul";
import { matchingIngredients } from "../utils/recipeAvailability";

import { applyPurchase, changeStock, mergeGroceries, restoreStock, type GroceryAddition } from "../utils/weeklyKitchen";

interface KitchenContextType {
  ingredients: Ingredient[];
  rotationSelection: string[];
  toggleRotationSelection: (id: string) => void;
  clearRotationSelection: () => void;
  toggleIngredient: (id: string) => void;
  stockHaul: (names: string[]) => void;
  setIngredientStock: (id: string, inStock: boolean) => void;
  recordDepletion: (ids: string[], completionId: string) => void;
  undoDepletion: (completionId: string) => void;
  updateGroceries: (additions: GroceryAddition[], replaceMeals?: string[], removeDepletion?: string) => void;
  addIngredient: (ingredient: Omit<Ingredient, "id">) => void;
  updateIngredient: (
    id: string,
    updates: Partial<Omit<Ingredient, "id">>
  ) => void;
  deleteIngredient: (id: string) => void;
  groceryItems: GroceryItem[];
addGroceryItem: (name: string, ingredientId?: string) => void;
addMissingStaples: () => void;
toggleGroceryItem: (id: string) => void;
removeGroceryItem: (id: string) => void;
finishShopping: () => void;
clearGroceryList: () => void;
}


const KitchenContext = createContext<KitchenContextType | undefined>(
  undefined
);

const STORAGE_KEY = "mickie-cafe-inventory";
const CONVENIENCE_CATALOG_KEY = "mickie-cafe-inventory-convenience-v1";
const GROCERY_STORAGE_KEY = "mickie-cafe-groceries";
const ROTATION_STORAGE_KEY = "mickie-cafe-rotation";

export function KitchenProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          if (localStorage.getItem(CONVENIENCE_CATALOG_KEY)) return parsed;
          const additions = convenienceIngredients.filter((item) => !matchingIngredients([item.name], parsed).length);
          return [...parsed, ...additions];
        }
      }
    } catch (error) {
      console.error("Unable to load inventory:", error);
    }

    return [...initialIngredients, ...convenienceIngredients];
  });

  const [rotationSelection, setRotationSelection] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ROTATION_STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) return saved.filter((id) => typeof id === "string");
    } catch {
      // Rotation remains usable without browser storage.
    }
    return [];
  });

  useEffect(() => {
    try { localStorage.setItem(ROTATION_STORAGE_KEY, JSON.stringify(rotationSelection)); } catch {
      // The current choices stay available for this session.
    }
  }, [rotationSelection]);

  function toggleRotationSelection(id: string) {
    setRotationSelection((previous) => previous.includes(id) ? previous.filter((value) => value !== id) : [...previous, id]);
  }

  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(GROCERY_STORAGE_KEY) ?? "[]");
      if (Array.isArray(stored)) return stored;
    } catch {
      // Start with an empty list if storage is unavailable.
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(GROCERY_STORAGE_KEY, JSON.stringify(groceryItems));
    } catch (error) {
      console.error("Unable to save the grocery list:", error);
    }
  }, [groceryItems]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(ingredients)
      );
      localStorage.setItem(CONVENIENCE_CATALOG_KEY, "1");
    } catch (error) {
      console.error("Unable to save inventory:", error);
    }
  }, [ingredients]);

  function toggleIngredient(id: string) {
    setIngredients((previous) =>
      previous.map((ingredient) =>
        ingredient.id === id
          ? { ...ingredient, inStock: !ingredient.inStock, stockChangeId: undefined }
          : ingredient
      )
    );
  }

  function setIngredientStock(id: string, inStock: boolean) {
    setIngredients((previous) => changeStock(previous, [id], inStock));
  }

  function recordDepletion(ids: string[], completionId: string) {
    setIngredients((previous) => changeStock(previous, ids, false, completionId));
  }

  function undoDepletion(completionId: string) {
    setIngredients((previous) => restoreStock(previous, completionId));
  }

  function updateGroceries(additions: GroceryAddition[], replaceMeals: string[] = [], removeDepletion?: string) {
    setGroceryItems((previous) => mergeGroceries(previous, additions, replaceMeals, removeDepletion));
  }

  function addIngredient(
    ingredient: Omit<Ingredient, "id">
  ) {
    setIngredients((previous) => [
      ...previous,
      {
        ...ingredient,
        id: crypto.randomUUID(),
      },
    ]);
  }

  function updateIngredient(
    id: string,
    updates: Partial<Omit<Ingredient, "id">>
  ) {
    setIngredients((previous) =>
      previous.map((ingredient) =>
        ingredient.id === id
          ? { ...ingredient, ...updates, stockChangeId: updates.inStock !== undefined && updates.inStock !== ingredient.inStock ? undefined : ingredient.stockChangeId }
          : ingredient
      )
    );
  }

  function deleteIngredient(id: string) {
    setIngredients((previous) =>
      previous.filter((ingredient) => ingredient.id !== id)
    );
  }

  function addGroceryItem(name: string, ingredientId?: string) {
    const cleanedName = name.trim();
    if (!cleanedName) return;
    const linkedId = ingredientId ?? matchingIngredients([cleanedName], ingredients)[0]?.id;
    updateGroceries([{ name: cleanedName, ingredientId: linkedId }]);
  }

  function addMissingStaples() {
    updateGroceries(ingredients.filter((ingredient) => ingredient.group === "staples" && !ingredient.inStock)
      .map(({ name, id }) => ({ name, ingredientId: id })));
  }

  function toggleGroceryItem(id: string) {
    setGroceryItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  }

  function removeGroceryItem(id: string) {
    setGroceryItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function finishShopping() {
    setIngredients((previous) => applyPurchase(previous, groceryItems));
    setGroceryItems((previous) => previous.filter((item) => !item.checked));
  }

  function clearGroceryList() {
    setGroceryItems([]);
  }

  return (
    <KitchenContext.Provider
      value={{
        ingredients,
        rotationSelection,
        toggleRotationSelection,
        clearRotationSelection: () => setRotationSelection([]),
        toggleIngredient,
        stockHaul: (names) => setIngredients((previous) => withHaulInStock(previous, names)),
        setIngredientStock,
        recordDepletion,
        undoDepletion,
        updateGroceries,
        addIngredient,
        updateIngredient,
        deleteIngredient,
        groceryItems,
        addGroceryItem,
        addMissingStaples,
        toggleGroceryItem,
        removeGroceryItem,
        finishShopping,
        clearGroceryList,
      }}
    >
      {children}
    </KitchenContext.Provider>
  );
}

export function useKitchen() {
  const context = useContext(KitchenContext);

  if (!context) {
    throw new Error(
      "useKitchen must be used within a KitchenProvider"
    );
  }

  return context;
}
