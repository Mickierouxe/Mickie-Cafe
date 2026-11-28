
import { Link } from "react-router-dom";
import {
  Refrigerator,
  ShoppingBasket,
  BookOpen,
  CalendarDays,
  Zap,
  CookingPot,
  ArrowUpRight,
} from "lucide-react";

const sections = [
  {
    title: "My Kitchen",
    description: "Whatcha be out of yo",
    path: "/inventory",
    icon: Refrigerator,
  },
  {
    title: "Grocery List",
    description: "Food.",
    path: "/groceries",
    icon: ShoppingBasket,
  },
  {
    title: "The Café Menu",
    description: "When you be extra asf and want to make a menu.",
    path: "/menu",
    icon: BookOpen,
  },
  {
    title: "Weekly Rotation",
    description: "Weekly things that arent horrid to make.",
    path: "/rotation",
    icon: CalendarDays,
  },
  {
    title: "No-Thinking Food",
    description: "When my dumb ass cant make a decision.",
    path: "/quick-foods",
    icon: Zap,
  },
  {
    title: "Cooking Guide",
    description: "References for stuff and things w cooking.",
    path: "/cooking-guide",
    icon: CookingPot,
  },
];

export default function Home() {
  return (
    <div className="home-page">
      <section className="welcome-banner">
        <span className="eyebrow">WELCOME TO YOUR LITTLE CAFÉ</span>
        <h2>What's cooking today?</h2>
        <Link to="/menu" className="primary-button">
          Explore the menu
          <ArrowUpRight size={16} />
        </Link>
      </section>

      <section className="home-section">
        <h2>Your kitchen essentials</h2>

        <div className="feature-grid">
          {sections.map(({ title, description, path, icon: Icon }) => (
            <Link to={path} className="feature-card" key={path}>
              <div className="feature-icon">
                <Icon size={25} strokeWidth={1.5} />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <ArrowUpRight className="card-arrow" size={18} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
