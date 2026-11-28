import type { FoodStyle } from "./householdRecipes";
import { newCafeMealTemplates } from "./extraMealTemplates";

export type MealCategory = "Breakfast" | "Lunch" | "Dinner";


export type EffortLevel =
  | "No thinking"
  | "Stupid easy"
  | "A little effort"
  | "Cooking for fun";

export interface Recipe {
  id: string;
  name: string;
  category: MealCategory;
  section: string;
  ingredients: string[][];

  description?: string;
  instructions?: string;
  effort?: EffortLevel;
  cookingTime?: number;
  servings?: number;
  favorite?: boolean;
  imageUrl?: string;
  sourceUrl?: string;
  quantities?: string[];
  templateId?: string;
  foodStyle?: FoodStyle;
  role?: "side";
  sideKind?: "vegetable" | "starch" | "bread";
  sideIds?: string[];
  minimalCookware?: boolean;
  offMenu?: boolean;
}


function recipe(
  name: string,
  category: MealCategory,
  section: string,
  ingredients: string
): Recipe {
  return {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    category,
    section,
    ingredients: ingredients
      .split(",")
      .map((item) =>
        item.split("|").map((value) => value.trim())
      ),
  };
}

export const recipes: Recipe[] = [
  // BREAKFAST

  recipe("Berry parfait", "Breakfast", "Breakfast",
    "Greek yogurt, Strawberries, Blueberries, Granola, Honey"),

  recipe("Salmon bagel", "Breakfast", "Breakfast",
    "Bagels, Smoked salmon, Cream cheese, Cucumbers, Red onion"),

  recipe("Breakfast bagel", "Breakfast", "Breakfast",
    "Bagels, Eggs, Bacon, Shredded cheddar"),

  recipe("Honey ricotta toast", "Breakfast", "Breakfast",
    "Sourdough, Ricotta, Honey, Strawberries|Blueberries"),

  recipe("Pesto egg toast", "Breakfast", "Breakfast",
    "Sourdough, Pesto, Eggs, Spinach"),

  recipe("Chocolate PB oats", "Breakfast", "Breakfast",
    "Oats, Soy milk, Peanut butter, Bananas, Dark chocolate chips"),

  recipe("Loaded rice cakes", "Breakfast", "Breakfast",
    "Rice cakes, Peanut butter, Bananas, Dark chocolate chips"),

  recipe("Breakfast quesadilla", "Breakfast", "Breakfast",
    "Eggs, Bacon, Shredded cheddar, Tortillas"),

  // LUNCH

  recipe("Caprese ciabatta", "Lunch", "Lunch",
    "Ciabatta, Fresh mozzarella, Slicing tomatoes|Cherry tomatoes, Pesto, Balsamic glaze"),

  recipe("Ham and cheese melt", "Lunch", "Lunch",
    "Sourdough, Deli ham, Shredded cheddar"),

  recipe("Mediterranean snack plate", "Lunch", "Lunch",
    "Hummus, Cucumbers, Feta, Pita chips, Slicing tomatoes|Cherry tomatoes"),

  recipe("Tuna melt", "Lunch", "Lunch",
    "Tuna, Shredded cheddar, Sourdough"),

  recipe("Pesto pasta salad", "Lunch", "Lunch",
    "Chickpea pasta, Fresh mozzarella, Slicing tomatoes|Cherry tomatoes, Spinach, Pesto"),

  recipe("Smoked salmon bowl", "Lunch", "Lunch",
    "Rice, Smoked salmon, Cucumbers, Avocado, Spicy mayo"),

  recipe("Adult lunchable", "Lunch", "Lunch",
    "Deli ham, String cheese|Cheese cubes|Shredded cheddar, Eggs|Hard-boiled eggs, Apples|Grapes|Strawberries|Blueberries|Bananas|Pineapple, Pita chips|Veggie straws|Goldfish|Tortilla chips"),

  recipe("Berry spinach salad", "Lunch", "Lunch",
    "Spinach, Strawberries, Feta, Pecans, Balsamic dressing|Balsamic glaze"),

  recipe("Sun-dried tomato naan", "Lunch", "Lunch",
    "Naan, Pesto, Fresh mozzarella, Sun-dried tomatoes"),

  // SHEET PAN DINNERS

  recipe("Garlic butter salmon", "Dinner", "Sheet Pans",
    "Salmon portions, Asparagus, Potatoes, Garlic butter"),

  recipe("Harvest sausage", "Dinner", "Sheet Pans",
    "Chicken sausage|Kielbasa, Sweet potatoes, Broccoli"),

  recipe("Steakhouse dinner", "Dinner", "Sheet Pans",
    "Steak portions|Fresh steak, Mushrooms, Potatoes, Green beans"),

  recipe("Kielbasa and potatoes", "Dinner", "Sheet Pans",
    "Kielbasa, Potatoes, Bell peppers, Red onion"),

  recipe("Roasted tofu", "Dinner", "Sheet Pans",
    "Tofu, Broccoli, Mushrooms, Bell peppers"),

  recipe("Garlic chicken", "Dinner", "Sheet Pans",
    "Chicken, Potatoes, Green beans, Minced garlic|Garlic butter"),

  recipe("Honey feta sweet potatoes", "Dinner", "Sheet Pans",
    "Sweet potatoes, Feta, Honey, Chickpeas"),

  // BOWLS AND SALADS

  recipe("Harvest bowl", "Dinner", "Bowls and Salads",
    "Sweet potatoes, Chicken sausage|Kielbasa, Spinach, Feta, Dried cranberries"),

  recipe("Steakhouse bowl", "Dinner", "Bowls and Salads",
    "Steak portions|Fresh steak, Potatoes, Mushrooms, Garlic butter"),

  recipe("Mediterranean bowl", "Dinner", "Bowls and Salads",
    "Couscous, Chickpeas, Cucumbers, Slicing tomatoes|Cherry tomatoes, Feta"),

  recipe("Crispy tofu bowl", "Dinner", "Bowls and Salads",
    "Rice, Tofu, Broccoli, Spicy mayo"),

  recipe("Southwest bowl", "Dinner", "Bowls and Salads",
    "Rice, Black beans, Canned corn, Avocado, Shredded cheddar"),

  recipe("Warm spinach salad", "Dinner", "Bowls and Salads",
    "Chicken sausage|Kielbasa, Mushrooms, Spinach, Balsamic dressing|Balsamic glaze"),

  recipe("Salmon berry salad", "Dinner", "Bowls and Salads",
    "Salmon portions, Spinach, Strawberries, Pecans, Feta"),

  // COMFORT FOOD

  recipe("Tuscan sausage pasta", "Dinner", "Comfort Food",
    "Chicken sausage|Kielbasa, Chickpea pasta, Spinach, Sun-dried tomatoes, Alfredo sauce"),

  recipe("Creamy vodka pasta", "Dinner", "Comfort Food",
    "Chickpea pasta, Vodka sauce, Fresh mozzarella"),

  recipe("Steak Alfredo", "Dinner", "Comfort Food",
    "Steak portions|Fresh steak, Chickpea pasta, Mushrooms, Alfredo sauce"),

  recipe("Crispy gnocchi", "Dinner", "Comfort Food",
    "Gnocchi, Chicken sausage|Kielbasa, Spinach, Pesto"),

  recipe("Sun-dried tomato ravioli", "Dinner", "Comfort Food",
    "Protein ravioli, Sun-dried tomatoes, Garlic butter"),

  recipe("Mushroom quesadilla", "Dinner", "Comfort Food",
    "Mushrooms, Spinach, Shredded cheddar, Tortillas"),

  recipe("Lazy Crunchwrap", "Dinner", "Comfort Food",
    "Tortillas, Black beans, Canned corn, Shredded cheddar, Tortilla chips"),

  recipe("Loaded baked potato", "Dinner", "Comfort Food",
    "Potatoes, Bacon, Shredded cheddar, Greek yogurt"),

  recipe("Broccoli cheese potato", "Dinner", "Comfort Food",
    "Potatoes, Broccoli, Shredded cheddar"),
];

export const newCafeRecipes: Recipe[] = newCafeMealTemplates.map((template) => ({
  id: template.id,
  templateId: template.id,
  name: template.name,
  category: template.category,
  section: "Caf\u00e9 Specials",
  effort: template.effort,
  cookingTime: template.cookingTime,
  servings: 1,
  ingredients: template.slots.map(({ options }) => [options[0].name]),
  quantities: template.slots.map(({ options: [food] }) => [food.amount, food.unit].filter((part) => part !== "").join(" ")),
  instructions: template.instructions.map((step, index) => (index + 1) + ". " + step).join("\n\n"),
}));
