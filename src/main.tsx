
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { KitchenProvider } from "./context/KitchenContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <KitchenProvider>
      <App />
    </KitchenProvider>
  </StrictMode>
);
