
import type { MealTemplate } from "./mealTemplates";
import type {
  MealCategory,
  EffortLevel,
} from "./recipes";

type Food = [
  name: string,
  amount: number,
  unit: string,
  preparation?: string
];

function meal(
  id: string,
  name: string,
  category: MealCategory,
  effort: EffortLevel,
  cookingTime: number,
  foods: Food[],
  instructions: string[]
): MealTemplate {
  return {
    id,
    name,
    category,
    effort,
    cookingTime,
    slots: foods.map(
      ([name, amount, unit, preparation], index) => ({
        label: `ingredient-${index}`,
        options: [
          {
            name,
            amount,
            unit,
            preparation,
          },
        ],
      })
    ),
    instructions,
  };
}

export const extraMealTemplates: MealTemplate[] = [

  // =====================================
  // BREAKFAST
  // =====================================

  meal(
    "salmon-cafe-bagel",
    "Fancy Little Salmon Bagel",
    "Breakfast",
    "Stupid easy",
    10,
    [
      ["Bagels", 1, "bagel"],
      ["Smoked salmon", 60, "g"],
      ["Cream cheese", 2, "tbsp"],
      ["Cucumbers", 0.25, "cup"],
    ],
    [
      "Toast the bagel.",
      "Spread generously with cream cheese.",
      "Layer with smoked salmon and sliced cucumber.",
      "Pretend you paid $16 for this at a café.",
    ]
  ),

  meal(
    "honey-ricotta-toast",
    "Main Character Ricotta Toast",
    "Breakfast",
    "No thinking",
    5,
    [
      ["Sourdough", 2, "slices"],
      ["Ricotta", 0.25, "cup"],
      ["Honey", 1, "tsp"],
      ["Strawberries", 0.5, "cup"],
    ],
    [
      "Toast the sourdough.",
      "Spread with ricotta.",
      "Add sliced strawberries and drizzle with honey.",
    ]
  ),

  meal(
    "sausage-breakfast-wrap",
    "Breakfast Burrito of Emotional Stability",
    "Breakfast",
    "Stupid easy",
    15,
    [
      ["Tortillas", 1, "large tortilla"],
      ["Eggs", 2, "eggs"],
      ["Chicken sausage", 1, "link"],
      ["Shredded cheddar", 0.25, "cup"],
    ],
    [
      "Cook sausage according to package directions.",
      "Scramble the eggs until set.",
      "Fill the tortilla with sausage, eggs and cheese.",
      "Fold and toast in a skillet until golden.",
    ]
  ),

  meal(
    "chocolate-banana-oats",
    "Chocolate Banana Breakfast Situation",
    "Breakfast",
    "No thinking",
    5,
    [
      ["Oats", 0.5, "cup"],
      ["Soy milk", 0.5, "cup"],
      ["Bananas", 1, "banana"],
      ["Peanut butter", 1, "tbsp"],
      ["Dark chocolate chips", 1, "tbsp"],
    ],
    [
      "Combine oats, soy milk and peanut butter.",
      "Refrigerate overnight.",
      "Top with banana and chocolate chips before eating.",
    ]
  ),

  meal(
    "sweet-potato-breakfast-hash",
    "Look at Me Making Breakfast",
    "Breakfast",
    "A little effort",
    25,
    [
      ["Sweet potatoes", 150, "g"],
      ["Chicken sausage", 1, "link"],
      ["Bell peppers", 0.5, "cup"],
      ["Eggs", 2, "eggs"],
    ],
    [
      "Dice the sweet potatoes and peppers.",
      "Cook potatoes in a lightly oiled skillet until tender.",
      "Add peppers and sausage, cooking sausage according to its package.",
      "Add eggs and cook until set.",
    ]
  ),

  meal(
    "avocado-feta-toast",
    "Financially Irresponsible Avocado Toast",
    "Breakfast",
    "No thinking",
    5,
    [
      ["Sourdough", 2, "slices"],
      ["Avocado", 0.5, "avocado"],
      ["Feta", 2, "tbsp"],
      ["Cherry tomatoes", 0.5, "cup"],
    ],
    [
      "Toast the bread.",
      "Mash avocado onto the toast.",
      "Top with feta and sliced tomatoes.",
    ]
  ),

  meal(
    "ham-breakfast-ciabatta",
    "Actually Worth Getting Out of Bed For",
    "Breakfast",
    "Stupid easy",
    10,
    [
      ["Ciabatta", 1, "roll"],
      ["Deli ham", 60, "g"],
      ["Eggs", 1, "egg"],
      ["Shredded cheddar", 0.25, "cup"],
    ],
    [
      "Cook the egg until set.",
      "Layer ham, egg and cheese inside the ciabatta.",
      "Toast until the cheese melts.",
    ]
  ),

  meal(
    "peanut-butter-rice-cakes",
    "Breakfast for the Chronically Unbothered",
    "Breakfast",
    "No thinking",
    5,
    [
      ["Rice cakes", 2, "cakes"],
      ["Peanut butter", 2, "tbsp"],
      ["Bananas", 1, "banana"],
      ["Honey", 1, "tsp"],
    ],
    [
      "Spread peanut butter onto the rice cakes.",
      "Top with sliced banana and honey.",
      "Congratulations. Breakfast happened.",
    ]
  ),

  meal(
    "pesto-mushroom-toast",
    "Little Woodland Mushroom Toast",
    "Breakfast",
    "Stupid easy",
    10,
    [
      ["Sourdough", 2, "slices"],
      ["Mushrooms", 1, "cup"],
      ["Pesto", 1, "tbsp"],
      ["Ricotta", 0.25, "cup"],
    ],
    [
      "Sauté sliced mushrooms until golden.",
      "Toast the sourdough.",
      "Spread with ricotta and pesto.",
      "Top with the warm mushrooms.",
    ]
  ),

  meal(
    "berry-cottage-cheese-toast",
    "Cute Little Berry Toast",
    "Breakfast",
    "No thinking",
    5,
    [
      ["Sourdough", 2, "slices"],
      ["Cottage cheese", 0.5, "cup"],
      ["Blueberries", 0.5, "cup"],
      ["Honey", 1, "tsp"],
    ],
    [
      "Toast the bread.",
      "Top with cottage cheese and blueberries.",
      "Drizzle with honey.",
    ]
  ),

  // =====================================
  // LUNCH
  // =====================================

  meal(
    "caprese-ciabatta",
    "I Own a Little Italian Café",
    "Lunch",
    "No thinking",
    5,
    [
      ["Ciabatta", 1, "roll"],
      ["Fresh mozzarella", 75, "g"],
      ["Slicing tomatoes", 1, "tomato"],
      ["Pesto", 1, "tbsp"],
      ["Balsamic glaze", 1, "tsp"],
    ],
    [
      "Slice the ciabatta.",
      "Spread pesto on the bread.",
      "Layer mozzarella and tomato.",
      "Finish with balsamic glaze.",
    ]
  ),

  meal(
    "mediterranean-hummus-wrap",
    "Little Mediterranean Lunch Wrap",
    "Lunch",
    "No thinking",
    5,
    [
      ["Tortillas", 1, "large tortilla"],
      ["Hummus", 3, "tbsp"],
      ["Cucumbers", 0.5, "cup"],
      ["Feta", 2, "tbsp"],
      ["Spinach", 1, "cup"],
    ],
    [
      "Spread hummus over the tortilla.",
      "Add cucumber, spinach and feta.",
      "Roll tightly and slice in half.",
    ]
  ),

  meal(
    "chickpea-feta-salad",
    "Fresh Little Forest Creature Salad",
    "Lunch",
    "No thinking",
    10,
    [
      ["Chickpeas", 0.75, "cup"],
      ["Cucumbers", 0.5, "cup"],
      ["Cherry tomatoes", 0.5, "cup"],
      ["Feta", 0.25, "cup"],
      ["Balsamic dressing", 2, "tbsp"],
    ],
    [
      "Drain and rinse the chickpeas.",
      "Chop cucumber and tomatoes.",
      "Toss everything together with dressing.",
    ]
  ),

  meal(
    "pesto-pasta-lunch",
    "Pasta Salad but Make It Cute",
    "Lunch",
    "Stupid easy",
    15,
    [
      ["Chickpea pasta", 75, "g"],
      ["Pesto", 2, "tbsp"],
      ["Fresh mozzarella", 50, "g"],
      ["Cherry tomatoes", 0.5, "cup"],
    ],
    [
      "Cook pasta according to the package.",
      "Drain and cool.",
      "Toss with pesto, mozzarella and tomatoes.",
      "Eat immediately or refrigerate for lunch.",
    ]
  ),

  meal(
    "salmon-rice-lunch",
    "Main Character Salmon Bowl",
    "Lunch",
    "Stupid easy",
    20,
    [
      ["Rice", 60, "g dry"],
      ["Smoked salmon", 75, "g"],
      ["Cucumbers", 0.5, "cup"],
      ["Avocado", 0.5, "avocado"],
      ["Spicy mayo", 1, "tbsp"],
    ],
    [
      "Cook rice according to package directions.",
      "Slice cucumber and avocado.",
      "Arrange everything over the rice.",
      "Finish with spicy mayo.",
    ]
  ),

  meal(
    "ham-cheddar-melt",
    "The Emotional Support Sandwich",
    "Lunch",
    "Stupid easy",
    10,
    [
      ["Sourdough", 2, "slices"],
      ["Deli ham", 80, "g"],
      ["Shredded cheddar", 0.5, "cup"],
      ["Garlic butter", 1, "tbsp"],
    ],
    [
      "Layer ham and cheddar between the bread.",
      "Spread garlic butter on the outside.",
      "Toast in a skillet until golden and melted.",
    ]
  ),

  meal(
    "pesto-naan-pizza",
    "Pizza Without the Commitment",
    "Lunch",
    "Stupid easy",
    12,
    [
      ["Naan", 1, "flatbread"],
      ["Pesto", 2, "tbsp"],
      ["Fresh mozzarella", 75, "g"],
      ["Cherry tomatoes", 0.5, "cup"],
    ],
    [
      "Spread pesto onto the naan.",
      "Top with mozzarella and tomatoes.",
      "Bake at 400°F for 8–12 minutes until hot and melted.",
    ]
  ),

  meal(
    "southwest-black-bean-bowl",
    "Burrito Bowl Without the $18 Price Tag",
    "Lunch",
    "Stupid easy",
    20,
    [
      ["Rice", 60, "g dry"],
      ["Black beans", 0.75, "cup"],
      ["Canned corn", 0.5, "cup"],
      ["Shredded cheddar", 0.25, "cup"],
      ["Salsa", 2, "tbsp"],
    ],
    [
      "Cook the rice.",
      "Drain and rinse beans and corn.",
      "Warm beans and corn in a skillet.",
      "Serve over rice with cheddar and salsa.",
    ]
  ),

  meal(
    "tuna-cheddar-melt",
    "Questionably Fancy Tuna Melt",
    "Lunch",
    "Stupid easy",
    10,
    [
      ["Tuna", 100, "g drained"],
      ["Greek yogurt", 2, "tbsp"],
      ["Sourdough", 2, "slices"],
      ["Shredded cheddar", 0.25, "cup"],
    ],
    [
      "Mix drained tuna with Greek yogurt.",
      "Spread onto sourdough and add cheese.",
      "Toast in a skillet until golden and melted.",
    ]
  ),

  meal(
    "strawberry-feta-salad",
    "Salad for Romanticizing Your Existence",
    "Lunch",
    "No thinking",
    5,
    [
      ["Spinach", 2, "cups"],
      ["Strawberries", 0.75, "cup"],
      ["Feta", 0.25, "cup"],
      ["Pecans", 2, "tbsp"],
      ["Balsamic dressing", 2, "tbsp"],
    ],
    [
      "Wash spinach and strawberries.",
      "Slice strawberries.",
      "Toss with feta, pecans and dressing.",
    ]
  ),

  meal(
    "mediterranean-couscous",
    "Tiny Vacation in a Bowl",
    "Lunch",
    "Stupid easy",
    15,
    [
      ["Couscous", 60, "g dry"],
      ["Chickpeas", 0.5, "cup"],
      ["Cucumbers", 0.5, "cup"],
      ["Feta", 0.25, "cup"],
      ["Balsamic dressing", 2, "tbsp"],
    ],
    [
      "Prepare couscous according to the package.",
      "Drain and rinse chickpeas.",
      "Mix with cucumber, feta and dressing.",
    ]
  ),

  meal(
    "apple-ham-snack-plate",
    "Adult Lunchable Deluxe",
    "Lunch",
    "No thinking",
    5,
    [
      ["Deli ham", 80, "g"],
      ["Apples", 1, "apple"],
      ["Fresh mozzarella", 60, "g"],
      ["Rice cakes", 2, "cakes"],
      ["Pecans", 2, "tbsp"],
    ],
    [
      "Slice the apple and mozzarella.",
      "Arrange everything on a plate.",
      "Assembly is a valid culinary technique.",
    ]
  ),

  // =====================================
  // DINNER
  // =====================================

  meal(
    "tuscan-sausage-pasta",
    "Emotional Support Tuscan Pasta",
    "Dinner",
    "Stupid easy",
    20,
    [
      ["Chickpea pasta", 75, "g"],
      ["Chicken sausage", 1, "link"],
      ["Spinach", 1, "cup"],
      ["Sun-dried tomatoes", 2, "tbsp"],
      ["Alfredo sauce", 0.5, "cup"],
    ],
    [
      "Cook the pasta.",
      "Slice and cook sausage according to its package.",
      "Add spinach, tomatoes and Alfredo sauce.",
      "Toss with pasta and heat through.",
    ]
  ),

  meal(
    "garlic-steak-rice",
    "Feed the Protein Goblin",
    "Dinner",
    "Stupid easy",
    25,
    [
      ["Steak portions", 150, "g"],
      ["Rice", 60, "g dry"],
      ["Broccoli", 1, "cup"],
      ["Garlic butter", 1, "tbsp"],
    ],
    [
      "Cook rice and steam broccoli.",
      "Sear steak until it reaches 145°F internally.",
      "Rest steak for at least 3 minutes before slicing.",
      "Serve over rice with broccoli and garlic butter.",
    ]
  ),

  meal(
    "crispy-pesto-gnocchi",
    "Gnocchi Is My Love Language",
    "Dinner",
    "Stupid easy",
    15,
    [
      ["Gnocchi", 150, "g"],
      ["Mushrooms", 1, "cup"],
      ["Pesto", 2, "tbsp"],
      ["Fresh mozzarella", 50, "g"],
    ],
    [
      "Prepare gnocchi according to package directions.",
      "Sauté mushrooms until golden.",
      "Pan-crisp the prepared gnocchi.",
      "Toss with pesto and mozzarella until warmed.",
    ]
  ),

  meal(
    "broccoli-cheddar-potato",
    "The Potato That Understands Me",
    "Dinner",
    "Stupid easy",
    15,
    [
      ["Potatoes", 1, "large potato"],
      ["Broccoli", 1, "cup"],
      ["Shredded cheddar", 0.5, "cup"],
      ["Greek yogurt", 2, "tbsp"],
    ],
    [
      "Scrub and pierce the potato.",
      "Microwave for 5 minutes, then continue in short intervals until tender.",
      "Steam broccoli.",
      "Split the potato and fill with broccoli, cheddar and yogurt.",
    ]
  ),

  meal(
    "kielbasa-pepper-skillet",
    "One Pan and Not a Single Fuck Given",
    "Dinner",
    "Stupid easy",
    20,
    [
      ["Kielbasa", 150, "g"],
      ["Bell peppers", 1, "cup"],
      ["Mushrooms", 0.5, "cup"],
      ["Garlic butter", 1, "tbsp"],
    ],
    [
      "Slice kielbasa and vegetables.",
      "Cook kielbasa according to its package.",
      "Sauté vegetables until tender.",
      "Combine with garlic butter.",
    ]
  ),

  meal(
    "garlic-salmon-dinner",
    "Look at Us Eating Like Adults",
    "Dinner",
    "A little effort",
    30,
    [
      ["Salmon portions", 150, "g"],
      ["Potatoes", 180, "g"],
      ["Asparagus", 1, "cup"],
      ["Garlic butter", 1, "tbsp"],
    ],
    [
      "Preheat oven to 425°F.",
      "Dice potatoes and roast for 20 minutes.",
      "Add thawed salmon and asparagus with garlic butter.",
      "Continue roasting until salmon reaches 145°F and vegetables are tender.",
    ]
  ),

  meal(
    "creamy-mushroom-pasta",
    "Mushroom Pasta for My Delicate Soul",
    "Dinner",
    "Stupid easy",
    20,
    [
      ["Chickpea pasta", 75, "g"],
      ["Mushrooms", 1, "cup"],
      ["Alfredo sauce", 0.5, "cup"],
      ["Spinach", 1, "cup"],
    ],
    [
      "Cook the pasta.",
      "Sauté mushrooms until browned.",
      "Add spinach and Alfredo sauce.",
      "Toss with pasta and heat through.",
    ]
  ),

  meal(
    "mediterranean-tofu-pan",
    "Mediterranean One-Pan Situation",
    "Dinner",
    "A little effort",
    35,
    [
      ["Tofu", 150, "g"],
      ["Sweet potatoes", 150, "g"],
      ["Bell peppers", 1, "cup"],
      ["Feta", 0.25, "cup"],
      ["Pesto", 1, "tbsp"],
    ],
    [
      "Preheat oven to 425°F.",
      "Dice sweet potatoes and roast for 15 minutes.",
      "Pat tofu dry, cube it and add with peppers.",
      "Roast another 20 minutes or until tender and golden.",
      "Finish with feta and pesto.",
    ]
  ),

  meal(
    "lazy-bean-crunchwrap",
    "We Have Taco Bell at Home",
    "Dinner",
    "Stupid easy",
    15,
    [
      ["Tortillas", 2, "tortillas"],
      ["Black beans", 0.75, "cup"],
      ["Shredded cheddar", 0.5, "cup"],
      ["Salsa", 2, "tbsp"],
      ["Greek yogurt", 2, "tbsp"],
    ],
    [
      "Drain and rinse beans, then warm them.",
      "Fill a tortilla with beans, cheese and salsa.",
      "Use the second tortilla to cover the filling and fold the edges.",
      "Toast seam-side down, then flip until golden.",
      "Serve with Greek yogurt.",
    ]
  ),

  meal(
    "spicy-tofu-bowl",
    "Crispy Tofu Goblin Bowl",
    "Dinner",
    "Stupid easy",
    25,
    [
      ["Tofu", 150, "g"],
      ["Rice", 60, "g dry"],
      ["Cucumbers", 0.5, "cup"],
      ["Spicy mayo", 1, "tbsp"],
      ["Crispy onions", 2, "tbsp"],
    ],
    [
      "Cook the rice.",
      "Pat tofu dry and cut into cubes.",
      "Air fry at 400°F for 12–18 minutes until golden.",
      "Serve with cucumber, spicy mayo and crispy onions.",
    ]
  ),

  meal(
    "sausage-naan-pizza",
    "Friday Night Energy on a Tuesday",
    "Dinner",
    "Stupid easy",
    20,
    [
      ["Naan", 1, "flatbread"],
      ["Vodka sauce", 0.25, "cup"],
      ["Chicken sausage", 1, "link"],
      ["Fresh mozzarella", 75, "g"],
    ],
    [
      "Cook sausage according to its package and slice.",
      "Spread vodka sauce onto naan.",
      "Add sausage and mozzarella.",
      "Bake at 400°F for 8–12 minutes until hot and melted.",
    ]
  ),

  meal(
    "sun-dried-tomato-ravioli",
    "Ravioli for the Emotionally Exhausted",
    "Dinner",
    "Stupid easy",
    15,
    [
      ["Protein ravioli", 150, "g"],
      ["Sun-dried tomatoes", 2, "tbsp"],
      ["Spinach", 1, "cup"],
      ["Alfredo sauce", 0.5, "cup"],
    ],
    [
      "Cook ravioli according to its package.",
      "Warm Alfredo sauce with tomatoes and spinach.",
      "Gently fold ravioli into the sauce.",
    ]
  ),

  meal(
    "steakhouse-potatoes",
    "Steakhouse Without the Financial Damage",
    "Dinner",
    "A little effort",
    35,
    [
      ["Steak portions", 150, "g"],
      ["Potatoes", 180, "g"],
      ["Mushrooms", 1, "cup"],
      ["Garlic butter", 1, "tbsp"],
    ],
    [
      "Dice potatoes and roast at 425°F until tender.",
      "Sauté mushrooms.",
      "Sear steak to 145°F internally and rest for 3 minutes.",
      "Serve with potatoes, mushrooms and garlic butter.",
    ]
  ),

  meal(
    "harvest-sausage-couscous",
    "Cozy Little Harvest Bowl",
    "Dinner",
    "Stupid easy",
    25,
    [
      ["Couscous", 60, "g dry"],
      ["Chicken sausage", 1, "link"],
      ["Sweet potatoes", 150, "g"],
      ["Feta", 0.25, "cup"],
    ],
    [
      "Dice sweet potatoes and roast at 425°F until tender.",
      "Prepare couscous.",
      "Cook sausage according to package directions.",
      "Combine everything and top with feta.",
    ]
  ),

  meal(
    "honey-feta-sweet-potato",
    "Sweet Potato Main Character Moment",
    "Dinner",
    "Stupid easy",
    15,
    [
      ["Sweet potatoes", 1, "large potato"],
      ["Chickpeas", 0.75, "cup"],
      ["Feta", 0.25, "cup"],
      ["Honey", 1, "tsp"],
    ],
    [
      "Scrub and pierce the sweet potato.",
      "Microwave until tender, checking in short intervals.",
      "Drain, rinse and warm the chickpeas.",
      "Fill the potato with chickpeas, feta and honey.",
    ]
  ),

  meal(
    "cheesy-broccoli-pasta",
    "Mac and Cheese's Responsible Cousin",
    "Dinner",
    "Stupid easy",
    20,
    [
      ["Chickpea pasta", 75, "g"],
      ["Broccoli", 1, "cup"],
      ["Alfredo sauce", 0.5, "cup"],
      ["Shredded cheddar", 0.25, "cup"],
    ],
    [
      "Cook pasta and steam broccoli.",
      "Warm Alfredo sauce with cheddar until melted.",
      "Combine pasta, broccoli and cheese sauce.",
    ]
  ),

  meal(
    "pesto-sausage-pasta",
    "Green Pasta Is Basically a Salad",
    "Dinner",
    "Stupid easy",
    20,
    [
      ["Chickpea pasta", 75, "g"],
      ["Chicken sausage", 1, "link"],
      ["Pesto", 2, "tbsp"],
      ["Cherry tomatoes", 0.5, "cup"],
    ],
    [
      "Cook the pasta.",
      "Slice and cook sausage according to its package.",
      "Add halved tomatoes and sauté briefly.",
      "Toss with pasta and pesto.",
    ]
  ),

  meal(
    "garlic-kielbasa-rice",
    "A Very Respectable Bowl of Stuff",
    "Dinner",
    "Stupid easy",
    20,
    [
      ["Rice", 60, "g dry"],
      ["Kielbasa", 120, "g"],
      ["Frozen peas", 0.5, "cup"],
      ["Garlic butter", 1, "tbsp"],
    ],
    [
      "Cook the rice.",
      "Cook sliced kielbasa according to its package.",
      "Cook peas according to package directions.",
      "Combine everything in a skillet with garlic butter.",
    ]
  ),
];
