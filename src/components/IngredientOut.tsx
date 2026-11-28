import { useKitchen } from "../context/KitchenContext";

export default function IngredientOut({ id, name }: { id?: string; name: string }) {
  const { ingredients, setIngredientStock } = useKitchen();
  if (!id || !ingredients.some((item) => item.id === id && item.inStock)) return null;
  return (
    <button className="ingredient-out" type="button" aria-label={"Mark " + name + " out of stock"} onClick={() => setIngredientStock(id, false)}>
      { "We’re out of this" }
    </button>
  );
}
