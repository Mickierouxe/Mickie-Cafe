
import type {
  MealCategory,
  EffortLevel,
} from "./recipes";

export interface MealOption {
  name: string;
  aliases?: string[];
  amount: number;
  unit: string;
  preparation?: string;
}

export interface MealSlot {
  label: string;
  options: MealOption[];
  optional?: boolean;
}

export interface MealTemplate {
  id: string;
  name: string;
  category: MealCategory;
  effort: EffortLevel;
  cookingTime: number;
  slots: MealSlot[];
  instructions: string[];
}

const food = (
  name: string,
  amount: number,
  unit: string,
  preparation = "",
  aliases: string[] = []
): MealOption => ({
  name,
  amount,
  unit,
  preparation,
  aliases,
});

const sausage = food(
  "Chicken sausage",
  1,
  "link",
  "Slice and cook according to the package directions. Raw poultry sausage must reach 165°F."
);

const kielbasa = food(
  "Kielbasa",
  120,
  "g",
  "Slice and cook according to the package directions."
);

const steak = food(
  "Steak portions",
  150,
  "g",
  "Sear steak to 145°F internally and rest for 3 minutes before slicing.",
  ["Fresh steak", "Steak"]
);

const salmon = food(
  "Salmon",
  150,
  "g",
  "Cook salmon until the internal temperature reaches 145°F.",
  ["Salmon portions", "Frozen salmon"]
);

const tofu = food(
  "Tofu",
  150,
  "g",
  "Pat dry, cube and cook in a nonstick pan until golden."
);

const eggs = food(
  "Eggs",
  2,
  "",
  "Cook eggs until the whites and yolks are firm."
);

const mushrooms = food(
  "Mushrooms",
  0.5,
  "cup",
  "Slice and sauté mushrooms until tender."
);

const spinach = food(
  "Spinach",
  1,
  "cup",
  "Wash spinach. Wilt it briefly if serving warm."
);

const peppers = food(
  "Bell peppers",
  0.5,
  "cup",
  "Slice and sauté peppers until tender."
);

const broccoli = food(
  "Broccoli",
  1,
  "cup",
  "Steam or roast broccoli until tender."
);

const feta = food("Feta", 2, "tbsp");
const pesto = food("Pesto", 1, "tbsp");
const avocado = food("Avocado", 0.5, "");

export const mealTemplates: MealTemplate[] = [
  {
    id: "creamy-pasta",
    name: "Creamy Pasta",
    category: "Dinner",
    effort: "Stupid easy",
    cookingTime: 20,

    slots: [
      {
        label: "Base",
        options: [
          food("Chickpea pasta", 75, "g"),
          food("Gnocchi", 150, "g"),
          food("Protein ravioli", 150, "g"),
        ],
      },
      {
        label: "Protein",
        options: [sausage, kielbasa, steak, tofu],
        optional: true,
      },
      {
        label: "Vegetables",
        options: [mushrooms, spinach, broccoli],
      },
      {
        label: "Sauce",
        options: [
          food("Alfredo sauce", 0.5, "cup"),
          food("Vodka sauce", 0.5, "cup"),
        ],
      },
      {
        label: "Topping",
        optional: true,
        options: [
          feta,
          food("Fresh mozzarella", 40, "g"),
          food("Sun-dried tomatoes", 2, "tbsp"),
        ],
      },
    ],

    instructions: [
      "Cook the base according to its package directions.",
      "{preparation}",
      "Combine the cooked ingredients with the sauce and warm through.",
      "Finish with your chosen topping, if included.",
    ],
  },

  {
    id: "harvest-bowl",
    name: "Harvest Bowl",
    category: "Lunch",
    effort: "Stupid easy",
    cookingTime: 25,

    slots: [
      {
        label: "Base",
        options: [
          food("Couscous", 60, "g"),
          food("Rice", 60, "g"),
          spinach,
        ],
      },
      {
        label: "Protein",
        options: [sausage, steak, tofu, salmon],
      },
      {
        label: "Vegetables",
        options: [
          food(
            "Sweet potatoes",
            150,
            "g",
            "Dice and roast sweet potatoes at 425°F until tender, about 20–30 minutes."
          ),
          peppers,
          broccoli,
          mushrooms,
        ],
      },
      {
        label: "Topping",
        optional: true,
        options: [
          feta,
          avocado,
          food("Crispy onions", 2, "tbsp"),
        ],
      },
      {
        label: "Sauce",
        options: [
          pesto,
          food("Balsamic dressing", 2, "tbsp"),
          food("Spicy mayo", 1, "tbsp"),
        ],
      },
    ],

    instructions: [
      "Prepare the grain according to package directions, or wash your greens if using spinach.",
      "{preparation}",
      "Arrange the base, protein and vegetables in a bowl.",
      "Finish with the sauce and any selected toppings.",
    ],
  },

  {
    id: "fancy-toast",
    name: "Unnecessarily Fancy Toast",
    category: "Breakfast",
    effort: "Stupid easy",
    cookingTime: 10,

    slots: [
      {
        label: "Bread",
        options: [
          food("Sourdough", 2, "slices"),
          food("Ciabatta", 1, "roll"),
          food("Bagels", 1, ""),
        ],
      },
      {
        label: "Protein",
        options: [
          eggs,
          food("Smoked salmon", 60, "g"),
          food("Deli ham", 60, "g"),
        ],
      },
      {
        label: "Spread",
        options: [
          food("Cream cheese", 2, "tbsp"),
          food("Ricotta", 3, "tbsp"),
          avocado,
        ],
      },
      {
        label: "Vegetables",
        optional: true,
        options: [
          food("Cucumbers", 0.25, "cup"),
          food("Cherry tomatoes", 0.5, "cup"),
          food("Arugula", 0.5, "cup"),
        ],
      },
      {
        label: "Finishing touch",
        optional: true,
        options: [
          pesto,
          food("Balsamic glaze", 1, "tsp"),
          food("Spicy mayo", 1, "tbsp"),
        ],
      },
    ],

    instructions: [
      "Toast the bread until lightly crisp.",
      "{preparation}",
      "Spread the selected cheese or avocado over the toast.",
      "Layer the remaining ingredients on top.",
    ],
  },

  {
    id: "sheet-pan",
    name: "One Pan Wonder",
    category: "Dinner",
    effort: "A little effort",
    cookingTime: 40,

    slots: [
      {
        label: "Potatoes",
        options: [
          food("Potatoes", 180, "g"),
          food("Sweet potatoes", 180, "g"),
        ],
      },
      {
        label: "Protein",
        options: [salmon, sausage, kielbasa, tofu],
      },
      {
        label: "Vegetables",
        options: [
          broccoli,
          peppers,
          food("Asparagus", 100, "g"),
          food("Green beans", 100, "g"),
        ],
      },
      {
        label: "Flavor",
        options: [
          food("Garlic butter", 1, "tbsp"),
          pesto,
        ],
      },
      {
        label: "Topping",
        optional: true,
        options: [feta, food("Crispy onions", 2, "tbsp")],
      },
    ],

    instructions: [
      "Preheat the oven to 425°F.",
      "Dice the potatoes, toss with some of the selected flavoring and roast on a lined sheet pan for 20 minutes.",
      "Add the chopped vegetables and selected protein. Continue roasting until the vegetables are tender and the protein is safely cooked.",
      "For salmon, allow roughly 10–15 minutes depending on thickness and check for 145°F. For sausage, follow package directions and verify the required internal temperature.",
      "Continue roasting potatoes if needed. Finish with the remaining flavoring and optional topping.",
    ],
  },

  {
    id: "snack-plate",
    name: "Adult Lunchable",
    category: "Lunch",
    effort: "No thinking",
    cookingTime: 5,

    slots: [
      {
        label: "Protein",
        options: [
          food("Deli ham", 80, "g"),
          food("Smoked salmon", 60, "g"),
          food("Hard-boiled eggs", 2, ""),
          food("Salami", 60, "g"),
        ],
      },
      {
        label: "Cheese",
        options: [
          food("Fresh mozzarella", 50, "g"),
          food("Cheese cubes", 50, "g"),
          food("String cheese", 2, "sticks"),
          feta,
        ],
      },
      {
        label: "Fruit",
        options: [
          food("Apples", 1, ""),
          food("Grapes", 1, "cup"),
          food("Strawberries", 1, "cup"),
        ],
      },
      {
        label: "Crunch",
        options: [
          food("Pita chips", 30, "g"),
          food("Rice cakes", 2, ""),
          food("Sourdough", 2, "slices"),
        ],
      },
      {
        label: "Dip",
        optional: true,
        options: [
          food("Hummus", 3, "tbsp"),
          food("Ranch dip", 2, "tbsp"),
          food("Whipped feta", 2, "tbsp"),
        ],
      },
    ],

    instructions: [
      "Wash and slice your fruit.",
      "Arrange everything on a plate or in a lunch container.",
      "Keep perishable ingredients chilled until ready to eat.",
      "Congratulations. Lunch exists and there is barely a dish involved.",
    ],
  },

  {
    id: "yogurt-bowl",
    name: "Main Character Breakfast Bowl",
    category: "Breakfast",
    effort: "No thinking",
    cookingTime: 5,

    slots: [
      {
        label: "Base",
        options: [
          food("Greek yogurt", 1, "cup"),
          food("Cottage cheese", 1, "cup"),
        ],
      },
      {
        label: "Fruit",
        options: [
          food("Strawberries", 0.5, "cup"),
          food("Blueberries", 0.5, "cup"),
          food("Bananas", 1, ""),
          food("Pineapple", 0.5, "cup"),
        ],
      },
      {
        label: "Crunch",
        options: [
          food("Granola", 0.25, "cup"),
          food("Pecans", 2, "tbsp"),
        ],
      },
      {
        label: "Extra",
        optional: true,
        options: [
          food("Honey", 1, "tsp"),
          food("Peanut butter", 1, "tbsp"),
          food("Dark chocolate chips", 1, "tbsp"),
        ],
      },
    ],

    instructions: [
      "Spoon the yogurt or cottage cheese into a bowl.",
      "Wash and chop fruit as needed.",
      "Add fruit, crunch and your optional extra.",
      "Eat while pretending you're at an overpriced little café.",
    ],
  },

  {
    id: "quesadilla",
    name: "Emotional Support Quesadilla",
    category: "Lunch",
    effort: "Stupid easy",
    cookingTime: 15,

    slots: [
      {
        label: "Base",
        options: [food("Tortillas", 2, "")],
      },
      {
        label: "Cheese",
        options: [food("Shredded cheddar", 0.5, "cup")],
      },
      {
        label: "Protein",
        options: [
          sausage,
          food("Black beans", 0.5, "cup", "Drain and rinse the beans."),
          food("Deli ham", 60, "g"),
        ],
      },
      {
        label: "Vegetables",
        optional: true,
        options: [peppers, mushrooms, spinach],
      },
      {
        label: "Dip",
        optional: true,
        options: [
          food("Salsa", 2, "tbsp"),
          food("Guacamole", 2, "tbsp"),
          food("Greek yogurt", 2, "tbsp"),
        ],
      },
    ],

    instructions: [
      "{preparation}",
      "Place one tortilla in a nonstick pan over medium heat.",
      "Add cheese and the prepared filling, then cover with the second tortilla.",
      "Cook for 2–3 minutes per side until golden and the cheese has melted.",
      "Slice and serve with your selected dip, if included.",
    ],
  },

  {
    id: "loaded-potato",
    name: "The Emotional Support Potato",
    category: "Dinner",
    effort: "Stupid easy",
    cookingTime: 20,

    slots: [
      {
        label: "Potato",
        options: [
          food("Potatoes", 1, "large"),
          food("Sweet potatoes", 1, "large"),
        ],
      },
      {
        label: "Protein",
        options: [
          sausage,
          food("Black beans", 0.5, "cup", "Drain and rinse the beans."),
          kielbasa,
        ],
      },
      {
        label: "Cheese",
        options: [
          feta,
          food("Shredded cheddar", 0.25, "cup"),
        ],
      },
      {
        label: "Vegetables",
        optional: true,
        options: [broccoli, spinach, mushrooms],
      },
      {
        label: "Sauce",
        optional: true,
        options: [
          food("Greek yogurt", 2, "tbsp"),
          food("Garlic butter", 1, "tbsp"),
          food("Salsa", 2, "tbsp"),
        ],
      },
    ],

    instructions: [
      "Scrub the potato and pierce it several times with a fork.",
      "Microwave until tender, starting with 5 minutes and adding time as needed.",
      "{preparation}",
      "Split open the potato and fill it with the prepared ingredients.",
      "Add cheese and sauce. Admire your extremely low-effort masterpiece.",
    ],
  },
  {
    id: "garlic-chickpea-skillet",
    name: "Garlic Butter Chickpea Skillet",
    category: "Dinner",
    effort: "Stupid easy",
    cookingTime: 15,
    slots: [
      { label: "Beans", options: [food("Chickpeas", 0.75, "cup")] },
      { label: "Vegetables", options: [spinach, broccoli, mushrooms] },
      { label: "Flavor", options: [food("Garlic butter", 1, "tbsp")] },
      { label: "Topping", optional: true, options: [feta, food("Crispy onions", 2, "tbsp")] },
    ],
    instructions: [
      "Drain and rinse the chickpeas. Pat them dry.",
      "Melt the garlic butter in a skillet over medium heat. Fry the chickpeas for 4 to 6 minutes, stirring occasionally.",
      "Push the chickpeas aside in the same skillet. Cook the chopped vegetables until tender, then toss everything together.",
      "Finish with the topping, if using.",
    ],
  },
  {
    id: "crunchy-cafe-wrap",
    name: "Crunchy Café Wrap",
    category: "Lunch",
    effort: "No thinking",
    cookingTime: 10,
    slots: [
      { label: "Wrap", options: [food("Tortillas", 1, "large tortilla")] },
      { label: "Spread", options: [food("Hummus", 2, "tbsp"), food("Whipped feta", 2, "tbsp")] },
      { label: "Crunch", options: [food("Cucumbers", 0.33, "cup"), food("Bell peppers", 0.33, "cup")] },
      { label: "Filling", options: [food("Chickpeas", 0.33, "cup"), food("Deli ham", 60, "g")] },
      { label: "Greens", optional: true, options: [food("Spinach", 0.5, "cup"), food("Arugula", 0.5, "cup")] },
    ],
    instructions: [
      "Spread the hummus or whipped feta across the tortilla.",
      "Slice the vegetables thinly. Drain the chickpeas if using them.",
      "Layer the filling, vegetables and optional greens in the center. Fold the sides in and roll tightly.",
    ],
  },
];
