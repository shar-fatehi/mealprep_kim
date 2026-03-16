import { MealPlan, Recipe, GroceryItem, MealSlot, IngredientCategory } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export function buildGroceryList(
  mealPlan: MealPlan,
  recipes: Recipe[],
  servingsPerMeal: number
): GroceryItem[] {
  const recipeMap = new Map<string, Recipe>(recipes.map((r) => [r.id, r]));

  // key → { item, quantity, recipeIds, recipeNames }
  const aggregated = new Map<
    string,
    { item: GroceryItem; scaledQty: number }
  >();

  for (const daySlots of Object.values(mealPlan.slots)) {
    for (const slotEntry of Object.values(daySlots) as Array<{ recipeId: string; locked: boolean } | null>) {
      if (!slotEntry) continue;
      const recipe = recipeMap.get(slotEntry.recipeId);
      if (!recipe) continue;

      const scaleFactor = servingsPerMeal / recipe.servings;

      for (const ingredient of recipe.ingredients) {
        // Normalise key: lowercase trimmed name + unit
        const key = `${ingredient.name.toLowerCase().trim()}||${ingredient.unit.toLowerCase().trim()}`;

        const scaledQty = ingredient.quantity * scaleFactor;

        if (aggregated.has(key)) {
          const existing = aggregated.get(key)!;
          existing.scaledQty += scaledQty;
          if (!existing.item.recipeIds.includes(recipe.id)) {
            existing.item.recipeIds.push(recipe.id);
            existing.item.recipeNames.push(recipe.title);
          }
        } else {
          aggregated.set(key, {
            scaledQty,
            item: {
              id: uuidv4(),
              name: ingredient.name,
              totalQuantity: 0, // will be set after loop
              unit: ingredient.unit,
              category: ingredient.category as IngredientCategory,
              checked: true,
              recipeIds: [recipe.id],
              recipeNames: [recipe.title],
            },
          });
        }
      }
    }
  }

  // Round quantities nicely and build final list
  const groceryItems: GroceryItem[] = Array.from(aggregated.values()).map(({ item, scaledQty }) => {
    item.totalQuantity = Math.round(scaledQty * 10) / 10;
    return item;
  });

  // Sort by category then name
  const categoryOrder: IngredientCategory[] = [
    'produce', 'meat', 'dairy', 'pantry', 'spices', 'frozen', 'other',
  ];
  groceryItems.sort((a, b) => {
    const catA = categoryOrder.indexOf(a.category as IngredientCategory);
    const catB = categoryOrder.indexOf(b.category as IngredientCategory);
    if (catA !== catB) return catA - catB;
    return a.name.localeCompare(b.name);
  });

  return groceryItems;
}
