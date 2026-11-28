export const cravings = {
  any: "Anything",
  creamy: "Creamy and cheesy",
  fresh: "Fresh and light",
  hearty: "Savory and hearty",
  sweet: "Sweet",
  spicy: "Spicy",
  cafe: "Cute café food",
  crunchy: "Crunchy",
};

export type Craving = keyof typeof cravings;

interface MealMetadata {
  tags: Craving[];
  family?: string;
  minimal?: boolean;
  minutes?: number;
}

export const metadata: Record<string, MealMetadata> = {};

function describe(ids: string, facts: Partial<MealMetadata>) {
  ids.split(" ").forEach((id) => {
    metadata[id] = { ...(metadata[id] ?? { tags: [] }), ...facts };
  });
}

function tag(craving: Craving, ids: string) {
  ids.split(" ").forEach((id) => {
    describe(id, { tags: [...(metadata[id]?.tags ?? []), craving] });
  });
}

tag("creamy", "creamy-pasta creamy-mushroom-pasta cheesy-broccoli-pasta tuscan-sausage-pasta creamy-vodka-pasta steak-alfredo broccoli-cheddar-potato broccoli-cheese-potato salmon-bagel salmon-cafe-bagel honey-ricotta-toast ham-cheddar-melt ham-and-cheese-melt tuna-cheddar-melt tuna-melt");
tag("fresh", "chickpea-feta-salad berry-spinach-salad strawberry-feta-salad salmon-berry-salad caprese-ciabatta mediterranean-hummus-wrap mediterranean-couscous mediterranean-bowl pesto-pasta-salad pesto-pasta-lunch avocado-feta-toast");
tag("hearty", "sheet-pan garlic-salmon-dinner garlic-butter-salmon steakhouse-potatoes steakhouse-dinner garlic-steak-rice steakhouse-bowl harvest-bowl harvest-sausage-couscous harvest-sausage kielbasa-and-potatoes garlic-kielbasa-rice kielbasa-pepper-skillet sweet-potato-breakfast-hash loaded-potato loaded-baked-potato southwest-bowl southwest-black-bean-bowl sausage-breakfast-wrap breakfast-quesadilla quesadilla mushroom-quesadilla mediterranean-tofu-pan roasted-tofu garlic-chicken warm-spinach-salad pesto-sausage-pasta");
tag("sweet", "yogurt-bowl berry-parfait honey-ricotta-toast chocolate-banana-oats chocolate-pb-oats peanut-butter-rice-cakes berry-cottage-cheese-toast honey-feta-sweet-potato honey-feta-sweet-potatoes");
tag("spicy", "spicy-tofu-bowl");
tag("cafe", "fancy-toast salmon-cafe-bagel salmon-bagel breakfast-bagel ham-breakfast-ciabatta honey-ricotta-toast avocado-feta-toast pesto-mushroom-toast pesto-egg-toast caprese-ciabatta smoked-salmon-bowl salmon-rice-lunch berry-cottage-cheese-toast pesto-naan-pizza sun-dried-tomato-naan sun-dried-tomato-ravioli");
tag("crunchy", "lazy-bean-crunchwrap lazy-crunchwrap crispy-pesto-gnocchi crispy-gnocchi crispy-tofu-bowl peanut-butter-rice-cakes loaded-rice-cakes adult-lunchable snack-plate mediterranean-snack-plate apple-ham-snack-plate quesadilla sausage-naan-pizza");
describe("fancy-toast salmon-cafe-bagel salmon-bagel honey-ricotta-toast avocado-feta-toast berry-cottage-cheese-toast snack-plate yogurt-bowl berry-parfait peanut-butter-rice-cakes loaded-rice-cakes chickpea-feta-salad strawberry-feta-salad mediterranean-hummus-wrap adult-lunchable apple-ham-snack-plate mediterranean-snack-plate berry-spinach-salad ham-cheddar-melt ham-and-cheese-melt tuna-cheddar-melt tuna-melt sheet-pan mediterranean-tofu-pan kielbasa-pepper-skillet mediterranean-couscous pesto-naan-pizza sausage-naan-pizza sweet-potato-breakfast-hash chocolate-banana-oats garlic-salmon-dinner", { minimal: true });
describe("berry-parfait adult-lunchable mediterranean-snack-plate loaded-rice-cakes honey-ricotta-toast", { minutes: 5 });
describe("salmon-bagel caprese-ciabatta berry-spinach-salad", { minutes: 10 });

describe("yogurt-bowl berry-parfait", { family: "parfait" });
describe("fancy-toast honey-ricotta-toast pesto-mushroom-toast avocado-feta-toast berry-cottage-cheese-toast pesto-egg-toast", { family: "toast" });
describe("salmon-cafe-bagel salmon-bagel", { family: "salmon-bagel" });
describe("chocolate-banana-oats chocolate-pb-oats", { family: "overnight-oats" });
describe("snack-plate apple-ham-snack-plate adult-lunchable mediterranean-snack-plate", { family: "snack-plate" });
describe("ham-cheddar-melt ham-and-cheese-melt tuna-cheddar-melt tuna-melt", { family: "melt" });
describe("creamy-pasta creamy-mushroom-pasta tuscan-sausage-pasta creamy-vodka-pasta steak-alfredo cheesy-broccoli-pasta", { family: "creamy-pasta" });
describe("quesadilla breakfast-quesadilla mushroom-quesadilla", { family: "quesadilla" });
describe("loaded-potato loaded-baked-potato broccoli-cheddar-potato broccoli-cheese-potato", { family: "loaded-potato" });
describe("sheet-pan garlic-butter-salmon garlic-salmon-dinner harvest-sausage steakhouse-potatoes steakhouse-dinner kielbasa-and-potatoes roasted-tofu mediterranean-tofu-pan garlic-chicken", { family: "sheet-pan" });
describe("lazy-bean-crunchwrap lazy-crunchwrap", { family: "crunchwrap" });
describe("southwest-black-bean-bowl southwest-bowl", { family: "southwest-bowl" });
describe("harvest-bowl harvest-sausage-couscous", { family: "harvest-bowl" });
describe("crispy-pesto-gnocchi crispy-gnocchi", { family: "gnocchi" });
describe("pesto-naan-pizza sausage-naan-pizza sun-dried-tomato-naan", { family: "naan-pizza" });
describe("salmon-rice-lunch smoked-salmon-bowl", { family: "salmon-bowl" });
describe("pesto-pasta-lunch pesto-pasta-salad", { family: "pasta-salad" });
tag("hearty", "garlic-chickpea-skillet");
tag("crunchy", "crunchy-cafe-wrap");
tag("cafe", "crunchy-cafe-wrap");
describe("garlic-chickpea-skillet crunchy-cafe-wrap", { minimal: true });
describe("crunchy-cafe-wrap mediterranean-hummus-wrap", { family: "cafe-wrap" });

tag("hearty", "garlic-kielbasa-couscous garlic-butter-gnocchi-peas spicy-black-bean-potato");
tag("spicy", "spicy-black-bean-potato");
tag("cafe", "pesto-white-pizza-toast chickpea-cucumber-naan smoked-salmon-cucumber-toast");
tag("fresh", "chickpea-cucumber-naan smoked-salmon-cucumber-toast");
tag("crunchy", "chickpea-cucumber-naan");
describe("pesto-white-pizza-toast chickpea-cucumber-naan smoked-salmon-cucumber-toast", { minimal: true });
describe("pesto-white-pizza-toast smoked-salmon-cucumber-toast", { family: "toast" });
describe("garlic-butter-gnocchi-peas", { family: "gnocchi" });
describe("spicy-black-bean-potato", { family: "loaded-potato" });

tag("sweet", "malt-o-meal-banana-bowl apple-peanut-butter-oats");
tag("hearty", "garlic-butter-salmon-peas steak-pesto-rice-bowl smoky-kielbasa-black-beans black-bean-cheddar-melt");
tag("crunchy", "crispy-cheddar-egg-toast chickpea-crunch-plate black-bean-cheddar-melt");
tag("creamy", "crispy-cheddar-egg-toast black-bean-cheddar-melt");
tag("fresh", "chickpea-crunch-plate");
tag("cafe", "crispy-cheddar-egg-toast");
describe("malt-o-meal-banana-bowl apple-peanut-butter-oats chickpea-crunch-plate black-bean-cheddar-melt smoky-kielbasa-black-beans", { minimal: true });
describe("crispy-cheddar-egg-toast", { family: "toast" });
describe("black-bean-cheddar-melt", { family: "melt" });
describe("malt-o-meal-banana-bowl apple-peanut-butter-oats", { family: "hot-cereal" });

tag("hearty", "shortcut-enchiladas black-bean-enchiladas shortcut-chicken-dumplings weeknight-tater-tot-casserole steakhouse-garlic-butter-steak shortcut-meatloaf bbq-kielbasa-skillet big-pot-beef-chili bean-chili-batch batch-bbq-pork bbq-pork-sandwich loaded-bbq-potato culvers-style-burger diner-patty-melt");
tag("creamy", "boxed-mac bbq-pulled-pork-mac-bowl taco-bell-style-cheesy-roll-up shortcut-tuna-noodle-casserole family-baked-ziti batch-chicken-rice black-bean-enchiladas");
tag("crunchy", "canes-style-tenders taco-bell-style-crunchwrap diner-patty-melt soup-and-crackers weeknight-tater-tot-casserole");
tag("sweet", "peanut-butter-jelly");
describe("peanut-butter-sandwich peanut-butter-jelly", { family: "peanut-butter-sandwich" });
describe("big-pot-beef-chili bean-chili-batch", { family: "chili" });
describe("shortcut-enchiladas black-bean-enchiladas", { family: "enchiladas" });
describe("loaded-bbq-potato", { family: "loaded-potato" });
describe("taco-bell-style-crunchwrap", { family: "crunchwrap" });
