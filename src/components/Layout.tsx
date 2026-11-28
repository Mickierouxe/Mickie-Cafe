
import { NavLink, Outlet } from "react-router-dom";

import {
  Coffee,
  House,
  Refrigerator,
  ShoppingBasket,
  BookOpen,
  CalendarDays,
  Zap,
  CookingPot,
  Sparkles,
} from "lucide-react";

const navigation = [
  {
    name: "Home",
    path: "/",
    icon: House,
  },
  {
    name: "The Food Stash",
    path: "/inventory",
    icon: Refrigerator,
  },
  {
    name: "Shit We Need",
    path: "/groceries",
    icon: ShoppingBasket,
  },
  {
    name: "What's Cookin'?",
    path: "/menu",
    icon: BookOpen,
  },
  {
    name: "This Week's Obsessions",
    path: "/rotation",
    icon: CalendarDays,
  },
  {
    name: "Bare Minimum Meals",
    path: "/quick-foods",
    icon: Zap,
  },
  {
    name: "How Not to Burn Shit",
    path: "/cooking-guide",
    icon: CookingPot,
  },
  {
    name: "Pinterest Made Me Do It",
    path: "/inspiration",
    icon: Sparkles,
  },
];

export default function Layout() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <Coffee size={32} strokeWidth={1.5} />

          <h1>The Mickie Café</h1>
        </div>

        <div className="nav-label">
          QUESTIONABLY DOMESTIC
        </div>

        <nav className="navigation">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} strokeWidth={1.7} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-note">
          <Coffee size={17} strokeWidth={1.5} />

          <p>
            Good food.
            <br />
            Questionable life choices.
          </p>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
