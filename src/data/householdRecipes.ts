import type { EffortLevel, MealCategory, Recipe } from "./recipes";

export const foodStyles = {
  "fed-is-fed": "Fed Is Fed",
  "fake-takeout": "Fake Takeout",
  "good-ol-dinner": "Good Ol' Dinner",
  "cook-once": "Cook Once Eat Forever",
};

export type FoodStyle = keyof typeof foodStyles;

type Food = [name: string | string[], quantity: string];

function main(
  style: FoodStyle, id: string, name: string, category: MealCategory, cookingTime: number,
  servings: number, foods: Food[], instructions = "", sideIds: string[] = []
): Recipe {
  const effort: EffortLevel = cookingTime <= 10 ? "No thinking" : cookingTime <= 25 ? "Stupid easy" : "A little effort";
  const leftovers = "Divide leftovers into shallow portions and refrigerate within 2 hours (within 1 hour above 90°F). Use refrigerated portions within 3 to 4 days or freeze them. Reheat leftovers to 165°F.";
  return {
    id, name, category, section: foodStyles[style], cookingTime, servings, effort, foodStyle: style, sideIds,
    ingredients: foods.map(([item]) => typeof item === "string" ? [item] : item),
    quantities: foods.map(([, quantity]) => quantity),
    instructions: style === "cook-once" ? instructions + "\n\n" + leftovers : instructions,
    minimalCookware: style === "fed-is-fed" || ["bbq-kielbasa-skillet", "shortcut-chicken-dumplings", "big-pot-beef-chili", "bean-chili-batch"].includes(id),
  };
}

function side(id: string, name: string, kind: NonNullable<Recipe["sideKind"]>, time: number, foods: Food[], instructions: string): Recipe {
  return {
    ...main("fed-is-fed", id, name, "Dinner", time, 2, foods, instructions),
    section: "Sides", role: "side", sideKind: kind, foodStyle: undefined,
  };
}

export const householdRecipes: Recipe[] = [

  // Fed Is Fed
  main("fed-is-fed", "cereal-and-milk", "Cereal and Milk", "Breakfast", 2, 1, [
      ["Cereal", "1 cup"],
      [["Milk","Soy milk"], "3/4 cup"],
  ]
  ),

  main("fed-is-fed", "peanut-butter-sandwich", "Peanut Butter Sandwich", "Lunch", 3, 1, [
      [["Sandwich bread","Sourdough"], "2 slices"],
      ["Peanut butter", "2 tbsp"],
  ]
  ),

  main("fed-is-fed", "peanut-butter-jelly", "Peanut Butter and Jelly", "Lunch", 3, 1, [
      [["Sandwich bread","Sourdough"], "2 slices"],
      ["Peanut butter", "2 tbsp"],
      ["Jam", "1 tbsp"],
  ]
  ),

  main("fed-is-fed", "deli-ham-and-cheese", "Ham and Cheese Sandwich", "Lunch", 5, 1, [
      [["Sandwich bread","Sourdough"], "2 slices"],
      ["Deli ham", "2 oz"],
      ["Sliced cheddar", "1 slice"],
  ],
    "",
    ["deli-coleslaw", "buttered-corn"]
  ),

  main("fed-is-fed", "cup-of-ramen", "Instant Ramen", "Lunch", 7, 1, [
      ["Instant ramen", "1 packet"],
  ],
    "Prepare the noodles and seasoning with water as directed on the packet."
  ),

  main("fed-is-fed", "ramen-and-peas", "Instant Ramen with Peas", "Dinner", 10, 1, [
      ["Instant ramen", "1 packet"],
      ["Frozen peas", "1/3 cup"],
  ],
    "Make the ramen according to the package. Cook the peas according to their package and stir them into the hot noodles."
  ),

  main("fed-is-fed", "soup-and-crackers", "Canned Soup and Crackers", "Lunch", 8, 1, [
      ["Canned soup", "1 can"],
      ["Crackers", "1 handful"],
  ],
    "Heat the soup according to the can, adding water if directed. Serve with crackers."
  ),

  main("fed-is-fed", "freezer-dinner", "Heat-and-Eat Frozen Dinner", "Dinner", 10, 1, [
      ["Frozen meals", "1 meal"],
  ],
    "Cook the frozen meal as directed on the package. Include any stirring and standing time it calls for."
  ),

  main("fed-is-fed", "boxed-mac", "Boxed Mac and Cheese", "Dinner", 15, 2, [
      ["Boxed macaroni and cheese", "1 box"],
      ["Milk", "1/4 cup or per box"],
      ["Butter", "2 to 4 tbsp or per box"],
  ],
    "Boil and drain the macaroni. Stir in the cheese packet, milk and butter as directed on the box.",
    ["steam-in-bag-broccoli", "buttered-peas"]
  ),

  main("fed-is-fed", "microwave-burrito", "Freezer Bean and Cheese Burrito", "Lunch", 5, 1, [
      ["Frozen bean and cheese burritos", "1 burrito"],
      ["Salsa", "2 tbsp"],
  ],
    "Cook the burrito as directed on the wrapper. Dip it in the salsa."
  ),


  // Fake Takeout
  main("fake-takeout", "canes-style-tenders", "Raising Cane’s–Inspired Chicken Tender Plate", "Dinner", 25, 2, [
      ["Frozen chicken tenders", "6 tenders"],
      ["Chicken dipping sauce", "1/4 cup"],
  ],
    "Cook the tenders according to the package. Serve hot with the dipping sauce.",
    ["crinkle-cut-fries", "frozen-texas-toast", "deli-coleslaw"]
  ),

  main("fake-takeout", "culvers-style-burger", "Culver’s-Inspired Butter Burger", "Dinner", 20, 2, [
      ["Ground beef", "1/2 lb"],
      ["Hamburger buns", "2 buns"],
      ["Butter", "1 tbsp"],
      ["Sliced cheddar", "2 slices"],
      ["Dill pickles", "6 slices"],
  ],
    "Shape the beef into two thin patties and cook in a hot skillet to 160°F. Add cheese right at the end. Butter and toast the buns, then add the patties and pickles.",
    ["frozen-cheese-curds", "crinkle-cut-fries", "deli-coleslaw"]
  ),

  main("fake-takeout", "taco-bell-style-crunchwrap", "Taco Bell–Inspired Beef Crunchwrap", "Dinner", 25, 2, [
      ["Ground beef", "1/2 lb"],
      ["Taco seasoning", "2 tbsp"],
      ["Large flour tortillas", "2 tortillas"],
      ["Tostada shells", "2 shells"],
      ["Nacho cheese sauce", "1/4 cup"],
      ["Sour cream", "2 tbsp"],
      ["Shredded lettuce", "1 cup"],
  ],
    "Brown the beef to 160°F and season according to the packet. Layer beef and warm cheese sauce in the centers of the tortillas. Top each with a tostada, sour cream and lettuce. Fold the tortilla edges into the center, then toast seam-side down in a dry skillet. Flip when golden.",
    ["microwave-spanish-rice", "shortcut-black-bean-side"]
  ),

  main("fake-takeout", "taco-bell-style-cheesy-roll-up", "Taco Bell–Inspired Cheesy Roll-Ups", "Lunch", 7, 1, [
      ["Tortillas", "2 tortillas"],
      ["Shredded cheddar", "1/2 cup"],
  ],
    "Scatter cheese over each tortilla and microwave briefly until melted. Roll and serve warm."
  ),

  main("fake-takeout", "taco-bell-style-bean-burrito", "Taco Bell–Inspired Bean Burrito", "Lunch", 12, 2, [
      ["Large flour tortillas", "2 tortillas"],
      ["Refried beans", "1 cup"],
      ["Taco sauce", "2 tbsp"],
      ["Shredded cheddar", "1/2 cup"],
      ["Red onion", "2 tbsp, diced"],
  ],
    "Warm the beans and tortillas. Add beans, cheese, onion and taco sauce, then fold and roll.",
    ["microwave-spanish-rice"]
  ),

  main("fake-takeout", "diner-patty-melt", "Diner Patty Melt", "Dinner", 25, 2, [
      ["Ground beef", "1/2 lb"],
      ["Sourdough", "4 slices"],
      ["Sliced cheddar", "2 slices"],
      ["Red onion", "1/2 onion, sliced"],
      ["Butter", "1 tbsp"],
  ],
    "Cook the onions in some butter until soft. Shape the beef and cook two thin patties to 160°F. Sandwich each with cheddar and onions. Butter the bread and toast in the skillet until both sides are golden.",
    ["crinkle-cut-fries", "dill-pickle-side"]
  ),

  main("fake-takeout", "bbq-pulled-pork-mac-bowl", "BBQ Pulled Pork Mac and Cheese Bowls", "Dinner", 20, 2, [
      ["Prepared BBQ pulled pork", "8 oz"],
      ["Boxed macaroni and cheese", "1 box"],
      ["Milk", "1/4 cup or per box"],
      ["Butter", "2 to 4 tbsp or per box"],
      ["BBQ sauce", "2 tbsp"],
  ],
    "Make the mac and cheese according to the box. Heat the prepared pork according to its package. Divide the mac between bowls, top with pork and drizzle with BBQ sauce.",
    ["deli-coleslaw", "steam-in-bag-broccoli"]
  ),

  main("fake-takeout", "bbq-pork-sandwich", "BBQ Pulled Pork Sandwiches", "Dinner", 15, 2, [
      ["Prepared BBQ pulled pork", "8 oz"],
      ["Hamburger buns", "2 buns"],
      ["Dill pickles", "6 slices"],
      ["BBQ sauce", "2 tbsp"],
  ],
    "Heat the pork according to the package and toast the buns. Pile pork onto each bun and add sauce and pickles.",
    ["deli-coleslaw", "buttered-corn", "crinkle-cut-fries"]
  ),

  main("fake-takeout", "loaded-bbq-potato", "Loaded BBQ Pork Potato", "Dinner", 20, 2, [
      ["Potatoes", "2 large"],
      ["Prepared BBQ pulled pork", "6 oz"],
      ["Shredded cheddar", "1/2 cup"],
      ["Sour cream", "2 tbsp"],
  ],
    "Scrub and pierce the potatoes. Microwave until fork-tender, checking at short intervals. Heat the pork according to the package. Split the potatoes and add the pork, cheddar and sour cream.",
    ["bagged-side-salad", "steam-in-bag-broccoli"]
  ),


  // Good Ol’ Dinner
  main("good-ol-dinner", "shortcut-enchiladas", "Shortcut Chicken Enchiladas", "Dinner", 40, 4, [
      ["Cooked shredded chicken", "2 cups"],
      ["Tortillas", "8 tortillas"],
      ["Enchilada sauce", "1 can (about 15 oz)"],
      ["Shredded cheddar", "1 1/2 cups"],
  ],
    "Heat the oven to 375°F. Spread a little sauce in a baking dish. Fill tortillas with chicken and half the cheese, roll, and place seam-side down. Cover with the rest of the sauce and cheese and bake until bubbling and 165°F in the center.",
    ["microwave-spanish-rice", "shortcut-black-bean-side"]
  ),

  main("good-ol-dinner", "black-bean-enchiladas", "Black Bean and Cheese Enchiladas", "Dinner", 35, 4, [
      ["Black beans", "2 cans (15 oz each)"],
      ["Tortillas", "8 tortillas"],
      ["Enchilada sauce", "1 can (about 15 oz)"],
      ["Shredded cheddar", "1 1/2 cups"],
  ],
    "Heat the oven to 375°F. Drain and rinse the beans. Roll beans and half the cheese in tortillas and set them seam-side down in a sauced baking dish. Cover with remaining sauce and cheese. Bake until hot and bubbling.",
    ["microwave-spanish-rice", "bagged-side-salad"]
  ),

  main("good-ol-dinner", "shortcut-chicken-dumplings", "Shortcut Chicken and Dumplings", "Dinner", 30, 4, [
      ["Chicken broth", "4 cups"],
      ["Cooked shredded chicken", "2 cups"],
      ["Frozen mixed vegetables", "2 cups"],
      ["Refrigerated biscuit dough", "1 tube (about 8 biscuits)"],
  ],
    "Bring broth and vegetables to a simmer and add the chicken. Cut the biscuits into small pieces and drop them on top. Cover and simmer gently until the dough is cooked through and the stew reaches 165°F. Cut one dumpling open to check that there’s no raw dough.",
    ["bagged-side-salad"]
  ),

  main("good-ol-dinner", "shortcut-tuna-noodle-casserole", "Tuna Noodle Casserole", "Dinner", 40, 4, [
      ["Egg noodles", "8 oz dry"],
      ["Tuna", "2 cans (5 oz each)"],
      ["Cream of mushroom soup", "1 can (about 10 oz)"],
      ["Frozen peas", "1 cup"],
      ["Milk", "1/2 cup"],
      ["Crispy onions", "1/2 cup"],
  ],
    "Heat the oven to 375°F and cook the noodles to al dente. Mix drained tuna, soup, milk and peas with the noodles. Bake in a casserole dish until bubbling and 165°F in the center. Scatter the crispy onions on top for the last few minutes.",
    ["bagged-side-salad", "steam-in-bag-broccoli"]
  ),

  main("good-ol-dinner", "weeknight-tater-tot-casserole", "Tater Tot Hotdish", "Dinner", 55, 6, [
      ["Ground beef", "1 lb"],
      ["Cream of mushroom soup", "1 can (about 10 oz)"],
      ["Frozen green beans", "2 cups"],
      ["Shredded cheddar", "1 cup"],
      ["Frozen tater tots", "1 lb"],
  ],
    "Heat the oven to 400°F. Brown beef to 160°F, then stir in soup and green beans. Spread in a casserole dish, cover with cheddar, and arrange tots in a single layer. Bake until the tots are crisp and the middle reaches 165°F.",
    ["bagged-side-salad", "deli-coleslaw"]
  ),

  main("good-ol-dinner", "steakhouse-garlic-butter-steak", "Steakhouse Garlic Butter Steak", "Dinner", 25, 2, [
      [["Steak portions","Fresh steak"], "2 steaks (about 6 oz each)"],
      ["Garlic butter", "2 tbsp"],
  ],
    "Thaw frozen steak in the refrigerator. Sear in a hot skillet, then lower the heat and baste with garlic butter. Cook to 145°F at the thickest part and rest for at least 3 minutes.",
    ["microwave-baked-potatoes", "buttered-green-beans", "bagged-side-salad", "microwave-mashed-potatoes"]
  ),

  main("good-ol-dinner", "shortcut-meatloaf", "Weeknight Meatloaf", "Dinner", 65, 4, [
      ["Ground beef", "1 lb"],
      ["Eggs", "1 egg"],
      ["Breadcrumbs", "1/2 cup"],
      ["Milk", "1/4 cup"],
      ["Ketchup", "1/4 cup"],
  ],
    "Heat the oven to 375°F. Mix beef, egg, breadcrumbs, milk and half the ketchup. Shape into a loaf on a rimmed baking sheet and brush with remaining ketchup. Bake until the center reaches 160°F.",
    ["microwave-mashed-potatoes", "buttered-green-beans", "frozen-texas-toast"]
  ),

  main("good-ol-dinner", "bbq-kielbasa-skillet", "BBQ Kielbasa Skillet", "Dinner", 20, 2, [
      ["Kielbasa", "8 oz"],
      ["Bell peppers", "1 pepper"],
      ["BBQ sauce", "1/4 cup"],
  ],
    "Slice the kielbasa and pepper. Brown them in a skillet, following the cooking directions on the sausage package. Stir in the BBQ sauce and let it glaze over gentle heat.",
    ["buttered-corn", "microwave-mashed-potatoes", "deli-coleslaw"]
  ),


  // Cook Once Eat Forever
  main("cook-once", "big-pot-beef-chili", "Big Pot Beef and Bean Chili", "Dinner", 45, 6, [
      ["Ground beef", "1 lb"],
      ["Kidney beans", "2 cans (15 oz each)"],
      ["Diced tomatoes", "2 cans (14.5 oz each)"],
      ["Chili seasoning", "1 packet"],
      ["Yellow onion", "1 onion, diced"],
  ],
    "Brown the beef and onion in a large pot until the beef reaches 160°F. Drain and rinse the beans. Stir in beans, tomatoes, seasoning and a little water if needed. Simmer for 25 minutes, stirring occasionally.",
    ["boxed-cornbread-side", "bagged-side-salad"]
  ),

  main("cook-once", "bean-chili-batch", "Three-Bean Pantry Chili", "Dinner", 35, 6, [
      ["Kidney beans", "1 can (15 oz)"],
      ["Black beans", "1 can (15 oz)"],
      ["Chickpeas", "1 can (15 oz)"],
      ["Diced tomatoes", "2 cans (14.5 oz each)"],
      ["Chili seasoning", "1 packet"],
      ["Canned corn", "1 can (about 15 oz)"],
  ],
    "Drain and rinse the beans and drain the corn. Combine with tomatoes, seasoning and enough water for your preferred thickness. Bring to a boil and simmer for 20 minutes.",
    ["boxed-cornbread-side", "microwave-baked-potatoes"]
  ),

  main("cook-once", "family-baked-ziti", "Family Pan of Baked Ziti", "Dinner", 50, 8, [
      ["Ziti", "1 lb dry"],
      ["Marinara sauce", "2 jars (24 oz each)"],
      ["Ricotta", "15 oz"],
      ["Shredded mozzarella", "2 cups"],
  ],
    "Heat the oven to 375°F. Cook the pasta slightly short of al dente and drain. Toss with sauce and layer in a baking dish with spoonfuls of ricotta. Top with mozzarella and bake until the center reaches 165°F and the top bubbles.",
    ["bagged-side-salad", "frozen-texas-toast"]
  ),

  main("cook-once", "batch-chicken-rice", "Chicken, Rice and Broccoli Bake", "Dinner", 45, 6, [
      ["Cooked shredded chicken", "3 cups"],
      ["Rice", "1 cup dry"],
      ["Frozen broccoli", "3 cups"],
      ["Cream of chicken soup", "1 can (about 10 oz)"],
      ["Milk", "1/2 cup"],
      ["Shredded cheddar", "1 cup"],
  ],
    "Heat the oven to 375°F. Cook rice and broccoli according to their packages. Mix with chicken, soup and milk in a casserole dish, top with cheddar and bake until bubbling and 165°F in the center.",
    ["bagged-side-salad"]
  ),

  main("cook-once", "batch-bbq-pork", "Slow Cooker BBQ Pulled Pork", "Dinner", 500, 8, [
      ["Pork shoulder", "3 lb, boneless"],
      ["BBQ sauce", "1 cup"],
      ["Chicken broth", "1/2 cup"],
  ],
    "Place thawed pork and broth in a slow cooker. Cook on low until fork-tender, about 8 hours depending on the cooker and cut. Pork must reach at least 145°F with a 3-minute rest, although shoulder typically needs longer to shred easily. Shred, discard large pieces of fat, and toss with BBQ sauce. Use portions for sandwiches, potatoes or mac bowls.",
    ["deli-coleslaw", "buttered-corn", "boxed-cornbread-side"]
  ),

  // Individual sides
  side("crinkle-cut-fries", "Crinkle-Cut Fries", "starch", 20, [
      ["Frozen crinkle-cut fries", "8 oz"],
  ], "Bake or air-fry according to the package."),
  side("frozen-texas-toast", "Garlic Texas Toast", "bread", 10, [
      ["Frozen garlic Texas toast", "2 slices"],
  ], "Bake the toast according to the box."),
  side("deli-coleslaw", "Deli Coleslaw", "vegetable", 2, [
      ["Prepared coleslaw", "1 cup"],
  ], ""),
  side("frozen-cheese-curds", "Wisconsin-Style Cheese Curds", "starch", 12, [
      ["Frozen cheese curds", "6 oz"],
  ], "Bake or air-fry according to the package."),
  side("microwave-spanish-rice", "Microwave Spanish Rice", "starch", 4, [
      ["Microwave Spanish rice", "1 pouch"],
  ], "Heat according to the pouch and fluff with a fork."),
  side("shortcut-black-bean-side", "Warm Salsa Black Beans", "vegetable", 7, [
      ["Black beans", "1 can (15 oz)"],
      ["Salsa", "2 tbsp"],
  ], "Drain and rinse the beans, then simmer with salsa until hot."),
  side("steam-in-bag-broccoli", "Steam-in-Bag Broccoli", "vegetable", 6, [
      ["Frozen broccoli", "2 cups"],
  ], "Steam or microwave according to the package."),
  side("buttered-peas", "Buttered Peas", "vegetable", 6, [
      ["Frozen peas", "1 1/2 cups"],
      ["Butter", "1 tbsp"],
  ], "Cook the peas according to the package. Drain and toss with butter."),
  side("buttered-corn", "Buttered Corn", "vegetable", 6, [
      ["Canned corn", "1 can (about 15 oz)"],
      ["Butter", "1 tbsp"],
  ], "Drain the corn, heat it and stir in the butter."),
  side("dill-pickle-side", "Dill Pickle Spears", "vegetable", 2, [
      ["Dill pickles", "4 spears"],
  ], ""),
  side("bagged-side-salad", "Bagged Side Salad", "vegetable", 4, [
      ["Bagged salad kit", "About 1/2 kit"],
  ], "Toss the greens with the dressing and toppings from the kit."),
  side("microwave-baked-potatoes", "Microwave Baked Potatoes", "starch", 12, [
      ["Potatoes", "2 medium"],
      ["Butter", "1 tbsp"],
  ], "Scrub and pierce each potato. Microwave until tender, turning them halfway and checking after 5 minutes. Split and add butter."),
  side("buttered-green-beans", "Buttered Green Beans", "vegetable", 7, [
      [["Green beans","Frozen green beans"], "2 cups"],
      ["Butter", "1 tbsp"],
  ], "Steam the beans until tender, drain and toss with butter."),
  side("microwave-mashed-potatoes", "Microwave Mashed Potatoes", "starch", 6, [
      ["Prepared mashed potatoes", "About 12 oz"],
  ], "Heat and stir according to the package."),
  side("boxed-cornbread-side", "Boxed Cornbread", "bread", 25, [
      ["Cornbread mix", "1 box"],
      ["Eggs", "1 egg or per box"],
      ["Milk", "1/3 cup or per box"],
  ], "Mix and bake as directed on the box. Portion any extra cornbread for another meal."),
];

export const cafeSidePairings: Record<string, string[]> = {
  "garlic-butter-salmon": ["buttered-green-beans", "microwave-baked-potatoes"],
  "garlic-butter-salmon-peas": ["microwave-mashed-potatoes", "frozen-texas-toast"],
  "steakhouse-dinner": ["buttered-green-beans", "bagged-side-salad"],
  "harvest-sausage": ["bagged-side-salad"],
  "steak-alfredo": ["bagged-side-salad", "frozen-texas-toast"],
  "creamy-pasta": ["bagged-side-salad", "frozen-texas-toast"],
  "tuscan-sausage-pasta": ["bagged-side-salad", "frozen-texas-toast"],
  "black-bean-cheddar-melt": ["dill-pickle-side"],
  "ham-and-cheese-melt": ["dill-pickle-side", "crinkle-cut-fries"],
  "tuna-melt": ["dill-pickle-side", "deli-coleslaw"],
  "smoky-kielbasa-black-beans": ["boxed-cornbread-side", "deli-coleslaw"],
  "pesto-white-pizza-toast": ["bagged-side-salad"],
};
