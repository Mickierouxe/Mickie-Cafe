
import type { Ingredient, IngredientGroup } from "../types";

function createIngredients(
  group: IngredientGroup,
  category: string,
  names: string[]
): Ingredient[] {
  return names.map((name) => ({
    id: `${group}-${category}-${name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-"),
    name,
    category,
    group,
    inStock: false,
  }));
}

export const initialIngredients: Ingredient[] = [
  // PERMANENT STAPLES

  ...createIngredients("staples", "Freezer", [
    "Salmon portions",
    "Chicken",
    "Steak portions",
    "Frozen peas",
    "Bacon",
  ]),

  ...createIngredients("staples", "Pantry", [
    "Chickpea pasta",
    "Couscous",
    "Rice",
    "Tuna",
    "Black beans",
    "Chickpeas",
    "Canned corn",
    "Peanut butter",
    "Granola",
    "Pecans",
    "Dried cranberries",
    "Dark chocolate chips",
    "Crispy onions",
    "Rice cakes",
    "Potatoes",
    "Sweet potatoes",
    "Oats",
  ]),

  ...createIngredients("staples", "Flavor Makers", [
    "Vodka sauce",
    "Sun-dried tomatoes",
    "Pesto",
    "Balsamic glaze",
    "Balsamic dressing",
    "Minced garlic",
    "Honey",
    "Garlic butter",
    "Alfredo sauce",
    "Spicy mayo",
  ]),

  ...createIngredients("staples", "Fridge Essentials", [
    "Eggs",
    "Shredded cheddar",
    "Cream cheese",
    "Soy milk",
    "Greek yogurt",
    "Tortillas",
  ]),

  // WEEKLY ROTATION

  ...createIngredients("rotation", "Proteins", [
    "Chicken sausage",
    "Kielbasa",
    "Tofu",
    "Fresh steak",
    "Smoked salmon",
    "Deli ham",
  ]),

  ...createIngredients("rotation", "Vegetables", [
    "Cucumbers",
    "Spinach",
    "Bell peppers",
    "Mushrooms",
    "Asparagus",
    "Broccoli",
    "Slicing tomatoes",
    "Cherry tomatoes",
    "Green beans",
    "Avocado",
    "Red onion",
    "Arugula",
  ]),

  ...createIngredients("rotation", "Fruit", [
    "Strawberries",
    "Blueberries",
    "Apples",
    "Bananas",
    "Pineapple",
    "Grapes",
  ]),

  ...createIngredients("rotation", "Specialty Dairy", [
    "Fresh mozzarella",
    "Feta",
    "Cottage cheese",
    "Ricotta",
  ]),

  ...createIngredients("rotation", "Bread and Bases", [
    "Ciabatta",
    "Sourdough",
    "Bagels",
    "Naan",
    "Protein ravioli",
    "Gnocchi",
  ]),

  ...createIngredients("rotation", "Dips and Extras", [
    "Hummus",
    "Ranch dip",
    "Guacamole",
    "Salsa",
    "Whipped feta",
    "Spinach artichoke dip",
  ]),

  // NO-THINKING FOOD

  ...createIngredients("quick-foods", "Workday Breakfasts", [
    "Protein bars",
    "Protein muffins",
    "Egg bites",
    "Mini quiches",
    "Bottled smoothies",
    "Protein shakes",
    "Greek yogurt cups",
    "Frozen breakfast sandwiches",
  ]),

  ...createIngredients("quick-foods", "Emergency Lunches", [
    "Canned ravioli",
    "Frozen meals",
    "Canned soup",
    "Tuna snack kits",
    "Instant mac and cheese",
    "Premade pasta salad",
    "Couscous cups",
    "Premade sandwiches",
  ]),

  ...createIngredients("quick-foods", "Pantry Snacks", [
    "Popcorn",
    "Pita chips",
    "Veggie straws",
    "Tortilla chips",
    "Goldfish",
    "Chocolate-covered almonds",
    "Yogurt-covered pretzels",
    "Granola bites",
    "Applesauce pouches",
    "Fig bars",
    "Fruit leather",
    "Trail mix",
    "Dark chocolate",
    "Beef sticks",
    "Jerky",
    "Granola bars",
  ]),

  ...createIngredients("quick-foods", "Fridge Snacks", [
    "String cheese",
    "Cheese cubes",
    "Hard-boiled eggs",
    "Deviled eggs",
    "Salami",
    "Pepperoni",
    "Prosciutto",
    "Chocolate pudding",
    "Yogurt parfaits",
    "Overnight oats",
    "Pinwheel wraps",
    "Tuna salad",
  ]),
];

export const convenienceIngredients: Ingredient[] = [
  ...createIngredients("rotation", "Dairy and Deli", [
    "Milk", "Butter", "Sliced cheddar", "Shredded mozzarella", "Sour cream", "Prepared coleslaw",
    "Prepared mashed potatoes", "Refrigerated biscuit dough", "Cooked shredded chicken",
  ]),
  ...createIngredients("rotation", "Bread and Produce", [
    "Sandwich bread", "Hamburger buns", "Large flour tortillas", "Yellow onion", "Shredded lettuce", "Bagged salad kit",
  ]),
  ...createIngredients("rotation", "Proteins", ["Ground beef", "Pork shoulder", "Prepared BBQ pulled pork"]),
  ...createIngredients("quick-foods", "Quick Pantry Meals", [
    "Cereal", "Instant ramen", "Crackers", "Boxed macaroni and cheese", "Microwave Spanish rice",
  ]),
  ...createIngredients("quick-foods", "Freezer Shortcuts", [
    "Frozen chicken tenders", "Frozen bean and cheese burritos", "Frozen crinkle-cut fries",
    "Frozen garlic Texas toast", "Frozen cheese curds", "Frozen tater tots", "Frozen broccoli",
    "Frozen mixed vegetables", "Frozen green beans",
  ]),
  ...createIngredients("rotation", "Sauces, Seasoning and Cans", [
    "Jam", "Chicken dipping sauce", "Dill pickles", "Taco seasoning", "Tostada shells",
    "Nacho cheese sauce", "Refried beans", "Taco sauce", "BBQ sauce", "Enchilada sauce", "Chicken broth",
    "Egg noodles", "Cream of mushroom soup", "Breadcrumbs", "Ketchup", "Kidney beans", "Diced tomatoes",
    "Chili seasoning", "Ziti", "Marinara sauce", "Cream of chicken soup", "Cornbread mix",
  ]),
];
