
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
} from "lucide-react";

const navigation = [
  { name: "Home", path: "/", icon: House },
  { name: "My Kitchen", path: "/inventory", icon: Refrigerator },
  { name: "Grocery List", path: "/groceries", icon: ShoppingBasket },
  { name: "Café Menu", path: "/menu", icon: BookOpen },
  { name: "Weekly Rotation", path: "/rotation", icon: CalendarDays },
  { name: "Quick Foods", path: "/quick-foods", icon: Zap },
  { name: "Cooking Guide", path: "/cooking-guide", icon: CookingPot },
];

export default function Layout() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <Coffee size={32} strokeWidth={1.5} />
          <h1>The Mickie Café</h1>
        </div>

        <div className="nav-label">YOUR KITCHEN</div>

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
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
