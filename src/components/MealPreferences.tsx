
import {
  Shuffle,
  Heart,
  Sparkles,
  BatteryLow,
  Beef,
  Leaf,
  CookingPot,
  BookOpen,
  WandSparkles,
} from "lucide-react";

import type {
  MealVibe,
  GenerationSource,
} from "../utils/mealGenerator";

import "../styles/meal-preferences.css";

const vibes = [
  {
    value: "any",
    name: "Whatever tastes good",
    description: "Just feed me.",
    icon: Shuffle,
  },
  {
    value: "comfort",
    name: "Emotional support food",
    description: "Warm, cozy, cheesy.",
    icon: Heart,
  },
  {
    value: "fancy",
    name: "Main character energy",
    description: "Cute little café meals.",
    icon: Sparkles,
  },
  {
    value: "lazy",
    name: "Barely functioning",
    description: "10 minutes or less.",
    icon: BatteryLow,
  },
  {
    value: "protein",
    name: "Protein goblin",
    description: "Feed the beast.",
    icon: Beef,
  },
  {
    value: "fresh",
    name: "Fresh little forest creature",
    description: "Fresh and colorful.",
    icon: Leaf,
  },
  {
    value: "one-pan",
    name: "Fuck doing dishes",
    description: "One-pan meals.",
    icon: CookingPot,
  },
] as const;

const sources = [
  {
    value: "any",
    name: "Just feed me",
    description: "A little bit of everything.",
    icon: Shuffle,
  },
  {
    value: "saved",
    name: "Old Reliable",
    description: "Something from my café menu.",
    icon: BookOpen,
  },
  {
    value: "new",
    name: "Culinary Witchcraft",
    description: "Make me something new.",
    icon: WandSparkles,
  },
] as const;

interface Props {
  vibe: MealVibe;
  source: GenerationSource;
  onVibeChange: (value: MealVibe) => void;
  onSourceChange: (value: GenerationSource) => void;
}

export default function MealPreferences({
  vibe,
  source,
  onVibeChange,
  onSourceChange,
}: Props) {
  return (
    <div className="meal-preferences">

      <section className="meal-preference-section">

        <div className="meal-preference-heading">
          <span>THE DAILY VIBE CHECK</span>

          <h3>
            What kind of human are we today?
          </h3>

          <p>
            Your emotional state is now a meal filter.
          </p>
        </div>

        <div className="meal-vibe-grid">
          {vibes.map(
            ({
              value,
              name,
              description,
              icon: Icon,
            }) => (
              <button
                type="button"
                key={value}
                aria-pressed={vibe === value}
                className={`meal-vibe-card ${
                  vibe === value ? "selected" : ""
                }`}
                onClick={() => onVibeChange(value)}
              >
                <Icon size={23} strokeWidth={1.5} />

                <strong>{name}</strong>

                <small>{description}</small>
              </button>
            )
          )}
        </div>

      </section>

      <section className="meal-preference-section">

        <div className="meal-preference-heading">
          <span>CHOOSE YOUR CHAOS</span>

          <h3>Where's dinner coming from?</h3>
        </div>

        <div className="meal-source-grid">
          {sources.map(
            ({
              value,
              name,
              description,
              icon: Icon,
            }) => (
              <button
                type="button"
                key={value}
                aria-pressed={source === value}
                className={`meal-source-card ${
                  source === value ? "selected" : ""
                }`}
                onClick={() => onSourceChange(value)}
              >
                <Icon size={21} strokeWidth={1.5} />

                <strong>{name}</strong>

                <small>{description}</small>
              </button>
            )
          )}
        </div>

      </section>

    </div>
  );
}
