
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import type { ReactNode } from "react";
import type { Ingredient, GroceryItem } from "../types";
import { initialIngredients } from "../data/ingredients";

interface KitchenContextType {
  ingredients: Ingredient[];
  toggleIngredient: (id: string) => void;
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
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (error) {
      console.error("Unable to load inventory:", error);
    }

    return initialIngredients;
  });

  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(ingredients)
      );
    } catch (error) {
      console.error("Unable to save inventory:", error);
    }
  }, [ingredients]);

  function toggleIngredient(id: string) {
    setIngredients((previous) =>
      previous.map((ingredient) =>
        ingredient.id === id
          ? { ...ingredient, inStock: !ingredient.inStock }
          : ingredient
      )
    );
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
          ? { ...ingredient, ...updates }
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
    setGroceryItems((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        name,
        checked: false,
        ingredientId,
      } groceryItems,
        addGroceryItem,
        addMissingStaples,
        toggleGroceryItem,
        removeGroceryItem,
        finishShopping,
        clearGroceryList, GroceryItem,
    ]);
  }

  function addMissingStaples() {
    setGroceryItems((previous) => {
      const missingStaples = ingredients.filter(
        (ingredient) => ingredient.inStock === false
      );

      const existingIds = new Set(
        previous
          .map((item) => (item as GroceryItem & { ingredientId?: string }).ingredientId)
          .filter(Boolean)
      );

      const additions = missingStaples
        .filter((ingredient) => !existingIds.has(ingredient.id))
        .map((ingredient) => ({
          id: crypto.randomUUID(),
          name: ingredient.name,
          checked: false,
          ingredientId: ingredient.id,
        } as GroceryItem));

      return [...previous, ...additions];
    });
  }

  function toggleGroceryItem(id: string) {
    setGroceryItems((previous) =>
      previous.map((item) => {
        if (item.id !== id) return item;

        const checked = (item as GroceryItem & { checked?: boolean }).checked;
        return { ...item, checked: !checked } as GroceryItem;
      })
    );
  }

  function removeGroceryItem(id: string) {
    setGroceryItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function finishShopping() {
    setIngredients((previous) =>
      previous.map((ingredient) => {
        const purchased = groceryItems.some((item) => {
          const groceryItem = item as GroceryItem & {
            checked?: boolean;
            ingredientId?: string;
          };
          return groceryItem.checked && groceryItem.ingredientId === ingredient.id;
        });

        return purchased ? { ...ingredient, inStock: true } : ingredient;
      })
    );

    setGroceryItems((previous) =>
      previous.filter(
        (item) => !(item as GroceryItem & { checked?: boolean }).checked
      )
    );
  }

  function clearGroceryList() {
    setGroceryItems([]);
  }

  return (
    <KitchenContext.Provider
      value={{
        ingredients,
        toggleIngredient,
        addIngredient,
        updateIngredient,
        deleteIngredient,
          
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
