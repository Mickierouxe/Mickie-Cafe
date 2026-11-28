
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
  safeFood?: boolean;
  stockChangeId?: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  ingredientId?: string;
  checked: boolean;
  manual?: boolean;
  plannedNeeds?: PlannedNeed[];
  depletionIds?: string[];
}

export interface PlannedNeed {
  mealId: string;
  mealName: string;
  quantity?: string;
  force?: boolean;
}
