
export type IngredientGroup =
  | "staples"
  | "rotation"
  | "quick-foods";

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  group: IngredientGroup;
  inStock: boolean;
}

export interface GroceryItem {
  id: string;
  name: string;
  ingredientId?: string;
  checked: boolean;
}
