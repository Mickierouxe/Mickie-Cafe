
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { KitchenProvider } from "./context/KitchenContext";
import { WeeklyKitchenProvider } from "./context/WeeklyKitchenContext";
import { RecipeProvider } from "./context/RecipeContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <KitchenProvider>
      <RecipeProvider>
        <WeeklyKitchenProvider>
          <App />
        </WeeklyKitchenProvider>
      </RecipeProvider>
    </KitchenProvider>
  </StrictMode>
);


if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register(import.meta.env.BASE_URL + "service-worker.js").catch((error) => {
      console.warn("Offline setup failed", error);
    });
  });
}
