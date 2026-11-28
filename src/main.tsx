
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { KitchenProvider } from "./context/KitchenContext";
import { RecipeProvider } from "./context/RecipeContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <KitchenProvider>
      <RecipeProvider>
        <App />
      </RecipeProvider>
    </KitchenProvider>
  </StrictMode>
);
