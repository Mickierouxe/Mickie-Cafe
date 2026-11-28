
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import "./styles/global.css";
import Inventory from "./pages/Inventory";

function Placeholder({ title }: { title: string }) {
  return (
    <div>
      <span className="eyebrow">THE MICKIE CAFÉ</span>
      <h2>{title}</h2>
      <p>Let there be things...</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/groceries" element={<Placeholder title="Grocery List" />} />
          <Route path="/menu" element={<Placeholder title="The Café Menu" />} />
          <Route path="/rotation" element={<Placeholder title="Weekly Rotation" />} />
          <Route path="/quick-foods" element={<Placeholder title="No-Thinking Food" />} />
          <Route path="/cooking-guide" element={<Placeholder title="Cooking Guide" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
