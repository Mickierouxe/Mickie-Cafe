import { useMemo, useRef, useState } from "react";
import { Camera, Sparkles } from "lucide-react";
import { useKitchen } from "../context/KitchenContext";
import { useRecipes } from "../context/RecipeContext";
import { useWeeklyKitchen } from "../context/WeeklyKitchenContext";
import { getHaulSuggestions, resolveHaul } from "../utils/groceryHaul";
import { matchingIngredients } from "../utils/recipeAvailability";

export default function GroceryHaul() {
  const { ingredients, groceryItems, updateGroceries, stockHaul } = useKitchen();
  const { recipes } = useRecipes();
  const { addMeals } = useWeeklyKitchen();
  const [text, setText] = useState("");
  const [haul, setHaul] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [imageStatus, setImageStatus] = useState("");
  const [reading, setReading] = useState(false);
  const [added, setAdded] = useState<string[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const suggestions = useMemo(() => getHaulSuggestions(haul, ingredients, recipes).slice(0, 6), [haul, ingredients, recipes]);

  function setHaulNames(names: string[]) {
    setHaul(names);
    setAdded([]);
    setStatus(names.length ? "" : "Add at least one grocery item to look up meals.");
  }

  async function readImage(file?: File) {
    if (!file || reading) return;
    setReading(true);
    setImageStatus("Loading the on-device text reader…");
    try {
      const { readGroceryImage } = await import("../utils/readGroceryImage");
      const read = await readGroceryImage(file, setImageStatus);
      const names = resolveHaul(read, ingredients, recipes, true);
      if (!names.length) {
        setImageStatus("No familiar ingredient names found. Try a tighter crop of the product names, or type them below.");
        return;
      }
      setText((previous) => resolveHaul([previous, names.join("\n")].filter(Boolean).join("\n"), ingredients, recipes).join("\n"));
      setImageStatus("Found " + names.length + " ingredient names. Check them, then look up meals.");
      inputRef.current?.focus();
    } catch {
      setImageStatus("Couldn’t read that image. Try a clear screenshot under 15 MB, or paste the product names.");
    } finally {
      setReading(false);
    }
  }

  return (
    <section id="grocery-haul" className="cafe-card grocery-haul">
      <h3><Sparkles size={20} aria-hidden="true" /> What can I make with this haul?</h3>
      <p>Type what you grabbed or paste your cart. Picks use the haul plus what’s already in your stash.</p>
      <form className="haul-form" onSubmit={(event) => { event.preventDefault(); setHaulNames(resolveHaul(text, ingredients, recipes)); }}>
        <label className="kitchen-field">
          Haul or cart items
          <textarea ref={inputRef} rows={3} value={text} placeholder="Spinach, strawberries, tomatoes…" onChange={(event) => setText(event.target.value)} />
        </label>
        <div className="weekly-actions">
          <button className="primary-button" type="submit" disabled={!text.trim() || reading}>Find meals for this haul</button>
          {groceryItems.length > 0 && <button className="cafe-secondary-button" type="button" onClick={() => {
            const names = groceryItems.map((item) => item.name);
            setText(names.join("\n"));
            setHaulNames(resolveHaul(names.join("\n"), ingredients, recipes));
          }}>Use my shopping list</button>}
        </div>
      </form>
      <label className="kitchen-field haul-image">
        <span><Camera size={17} aria-hidden="true" /> Read a screenshot or food label</span>
        <input type="file" accept="image/*" disabled={reading} onChange={(event) => {
          void readImage(event.target.files?.[0]);
          event.target.value = "";
        }} />
        <small>Reads visible English text on your device. First use needs internet to load the reader. Unlabeled food still needs a name.</small>
      </label>
      {imageStatus && <p role="status">{imageStatus}</p>}
      {haul.length > 0 && (
        <div className="haul-results">
          <p><strong>Using</strong> {haul.join(", ")}</p>
          <div className="weekly-actions">
            <button className="cafe-secondary-button" type="button" onClick={() => {
              updateGroceries(haul.map((name) => ({ name, ingredientId: matchingIngredients([name], ingredients)[0]?.id })));
              setStatus("Haul items are on your shopping list.");
            }}>Add haul to shopping list</button>
            <button className="cafe-secondary-button" type="button" onClick={() => {
              stockHaul(haul);
              setStatus("Marked haul items in stock.");
            }}>Mark haul in stock</button>
          </div>
          {suggestions.length ? (
            <ul className="weekly-list">
              {suggestions.map(({ recipe, availability, used }) => (
                <li className="weekly-choice" key={recipe.id}>
                  <div>
                    <strong>{recipe.name}</strong>
                    <small>Uses {used.join(", ")}</small>
                    <small>{availability.ready ? "Ready with this haul" : "Still need " + availability.missing.map((item) => item.name).join(", ")}</small>
                    <details className="weekly-details">
                      <summary>Ingredients and prep</summary>
                      <ul>{availability.requirements.map((item, index) => (
                        <li key={index}>{recipe.quantities?.[index]} {item.name}</li>
                      ))}</ul>
                      {recipe.instructions && <p className="weekly-instructions">{recipe.instructions}</p>}
                    </details>
                  </div>
                  <button className="cafe-secondary-button" type="button" disabled={added.includes(recipe.id)} onClick={() => {
                    addMeals([{ recipe }]);
                    setAdded((previous) => [...previous, recipe.id]);
                    setStatus(recipe.name + " added to the weekly menu.");
                  }}>{added.includes(recipe.id) ? "Added to weekly menu" : "Add to weekly menu"}</button>
                </li>
              ))}
            </ul>
          ) : <p>No recipes use those items yet. Try adding more of your haul or typing a more specific product name.</p>}
        </div>
      )}
      {status && <p role="status">{status}</p>}
    </section>
  );
}
