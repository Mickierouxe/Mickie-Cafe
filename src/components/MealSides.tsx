import IngredientOut from "./IngredientOut";
import { ShoppingBasket } from "lucide-react";
import { useKitchen } from "../context/KitchenContext";
import type { Recipe } from "../data/recipes";
import { getRecipeAvailability, normalizeIngredient } from "../utils/recipeAvailability";

export default function MealSides({ sides }: { sides: Recipe[] }) {
  const { ingredients, groceryItems, addGroceryItem } = useKitchen();
  if (!sides.length) return null;

  return (
    <section className="meal-side-list" aria-label="Sides for this meal">
      <h4>On the side</h4>
      {sides.map((side) => {
        const availability = getRecipeAvailability(side, ingredients);
        const needsShopping = availability.missing.filter((item) => !groceryItems.some((grocery) =>
          (item.ingredientId && grocery.ingredientId === item.ingredientId) ||
          normalizeIngredient(item.name) === normalizeIngredient(grocery.name)
        ));
        return (
          <details key={side.id} className="meal-side">
            <summary>{side.name} <small>{availability.ready ? "(in stock)" : "(" + availability.missing.length + " missing)"}</small></summary>
            <p>Makes {side.servings} servings · about {side.cookingTime} min</p>
            <ul>
              {availability.requirements.map((item, index) => (
                <li key={index}>{side.quantities?.[index]} {item.name}{item.available ? "" : " (missing)"} <IngredientOut id={item.ingredientId} name={item.name} /></li>
              ))}
            </ul>
            {side.instructions && <p>{side.instructions}</p>}
            {availability.missing.length > 0 && (
              <button className="cafe-secondary-button" type="button" disabled={!needsShopping.length} onClick={() =>
                needsShopping.forEach((item) => addGroceryItem(item.name, item.ingredientId))
              }>
                <ShoppingBasket size={16} />
                {needsShopping.length ? "Add missing side ingredients" : "Already on grocery list"}
              </button>
            )}
          </details>
        );
      })}
    </section>
  );
}
