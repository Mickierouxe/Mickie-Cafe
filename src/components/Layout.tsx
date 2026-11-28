import { useRef, useState } from "react";

import { NavLink, Outlet } from "react-router-dom";

import {
  Coffee,
  House,
  Refrigerator,
  ShoppingBasket,
  BookOpen,
  CalendarDays,
  MoonStar,
  Zap,
  CookingPot,
  Sparkles,
  Menu,
  X,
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
    name: "The Weekly Restock",
    path: "/weekly",
    icon: MoonStar,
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

const mobileLinks = [
  { path: "/", label: "Home", icon: House },
  { path: "/inventory", label: "Stash", icon: Refrigerator },
  { path: "/groceries", label: "Groceries", icon: ShoppingBasket },
  { path: "/weekly", label: "Weekly", icon: MoonStar },
];

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  return (
    <div className="app-layout">
      <aside className="sidebar" onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}>
        <div className="sidebar-brand-row">
          <NavLink to="/" className="brand" onClick={() => setMenuOpen(false)}>
            <Coffee size={32} strokeWidth={1.5} aria-hidden="true" />
            <h1>The Mickie Café</h1>
          </NavLink>
          <button
            type="button" className="mobile-menu-toggle" ref={menuButton}
            aria-expanded={menuOpen} aria-controls="cafe-navigation"
            onClick={() => setMenuOpen((previous) => !previous)}
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
        <nav className="mobile-quick-links" aria-label="Kitchen shortcuts">
          {mobileLinks.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === "/"} onClick={() => setMenuOpen(false)}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-label">
          THE KITCHEN COVEN
        </div>

        <nav id="cafe-navigation" className="navigation" aria-label="Café navigation" data-open={menuOpen}>
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setMenuOpen(false)}
              data-mobile-shortcut={mobileLinks.some((link) => link.path === path) || undefined}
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
            A little kitchen magic.
          </p>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
