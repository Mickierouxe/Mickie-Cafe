
import { useState } from "react";
import {
  Clock,
  Thermometer,
  CookingPot,
  Fish,
  Beef,
  Drumstick,
  Leaf,
  Sandwich,
  Flame,
  Refrigerator,
  Search,
} from "lucide-react";

import "../styles/cafe.css";

const guides = [
  {
    name: "Salmon",
    icon: Fish,
    method: "Air fryer",
    temperature: "390°F",
    time: "8–12 minutes",
    instructions:
      "Air fry thawed fillets until the internal temperature reaches 145°F.",
  },
  {
    name: "Steak bites",
    icon: Beef,
    method: "Stovetop",
    temperature: "Hot pan",
    time: "Until cooked",
    instructions:
      "Sear in a hot pan with oil and finish with garlic butter. Whole-cut beef should reach 145°F with a 3-minute rest.",
  },
  {
    name: "Chicken",
    icon: Drumstick,
    method: "Air fryer",
    temperature: "400°F",
    time: "10–14 minutes",
    instructions:
      "Air fry thawed small pieces until the internal temperature reaches 165°F.",
  },
  {
    name: "Crispy tofu",
    icon: Leaf,
    method: "Air fryer",
    temperature: "400°F",
    time: "12–18 minutes",
    instructions:
      "Pat extra-firm tofu dry, cube it, and toss with oil and cornstarch before air frying.",
  },
  {
    name: "Potatoes",
    icon: CookingPot,
    method: "Microwave",
    temperature: "High power",
    time: "8–10 minutes",
    instructions:
      "Wash and pierce the potato. Microwave for 5 minutes, flip, then cook another 3–5 minutes or until soft. Sweet potatoes often take 5–8 minutes total.",
  },
  {
    name: "Quesadilla",
    icon: Sandwich,
    method: "Stovetop",
    temperature: "Medium heat",
    time: "2–3 minutes per side",
    instructions:
      "Fill with cheese and ready-to-eat ingredients, fold, and toast on both sides.",
  },
  {
    name: "Sheet pan dinners",
    icon: Flame,
    method: "Oven",
    temperature: "425°F",
    time: "Varies",
    instructions:
      "Give potatoes a 15–20 minute head start before adding faster-cooking ingredients. Check each protein for safe doneness.",
  },
];

export default function CookingGuide() {
  const [search, setSearch] = useState("");

  const filtered = guides.filter((guide) =>
    `${guide.name} ${guide.method} ${guide.instructions}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="cafe-page">
      <header className="cafe-header">
        <span className="eyebrow">
          LITTLE KITCHEN SHORTCUTS
        </span>
        <h2>Cooking Guide</h2>
        <p>Good food without an elaborate cooking project.</p>
      </header>

      <div className="cafe-toolbar">
        <div className="cafe-search">
          <Search size={18} />
          <input
            aria-label="Search cooking guide"
            placeholder="What are you cooking?"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <div className="cafe-grid">
        {filtered.map(({ icon: Icon, ...guide }) => (
          <article className="cafe-card" key={guide.name}>
            <div className="quick-food-icon">
              <Icon size={26} strokeWidth={1.5} />
            </div>

            <span className="eyebrow">{guide.method}</span>
            <h3>{guide.name}</h3>

            <div className="cooking-details">
              <span>
                <Thermometer size={16} />
                {guide.temperature}
              </span>
              <span>
                <Clock size={16} />
                {guide.time}
              </span>
            </div>

            <p className="cooking-instructions">
              {guide.instructions}
            </p>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="cafe-empty">
          No cooking guides found.
        </div>
      )}

      <section className="quick-food-banner">
        <Refrigerator size={30} strokeWidth={1.4} />

        <div>
          <h3>A little food safety reminder</h3>
          <p>
            Cooking times are estimates. Thickness and
            appliances vary. Thaw proteins in the fridge.
            Refrigerate cooked leftovers within two hours
            and use within 3–4 days or freeze.
          </p>
        </div>
      </section>
    </div>
  );
}
