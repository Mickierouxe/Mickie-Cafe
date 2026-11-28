
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/Layout";

import Home from "./pages/Home";
import Inventory from "./pages/Inventory";
import GroceryList from "./pages/GroceryList";
import CafeMenu from "./pages/CafeMenu";
import WeeklyKitchen from "./pages/WeeklyKitchen";
import WeeklyRotation from "./pages/WeeklyRotation";
import QuickFoods from "./pages/QuickFoods";
import CookingGuide from "./pages/CookingGuide";
import RecipeEditor from "./pages/RecipeEditor";
import RecipeGenerator from "./pages/RecipeGenerator";
import Inspiration from "./pages/Inspiration";


import "./styles/global.css";
import "./styles/controls.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />

          <Route path="/inventory" element={<Inventory />} />
          <Route path="/groceries" element={<GroceryList />} />
          <Route path="/weekly" element={<WeeklyKitchen />} />

          <Route path="/menu" element={<CafeMenu />} />

          <Route
            path="/menu/new"
            element={<RecipeGenerator />}
          />

          <Route
            path="/menu/manual"
            element={<RecipeEditor key="new-recipe" />}
          />

          <Route
            path="/menu/:id/edit"
            element={<RecipeEditor />}
          />

          <Route
            path="/rotation"
            element={<WeeklyRotation />}
          />

          <Route
            path="/quick-foods"
            element={<QuickFoods />}
          />

          <Route
            path="/cooking-guide"
            element={<CookingGuide />}
          />

          <Route
            path="/inspiration"
            element={<Inspiration />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
