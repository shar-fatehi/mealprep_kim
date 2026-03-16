import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { MealPlan, GroceryItem, UserPreferences, MealSlot, IngredientCategory } from '@/types';
import Link from 'next/link';

interface SharedPageProps {
  params: { shareId: string };
}

const categoryLabels: Record<IngredientCategory, string> = {
  produce: 'Produce',
  pantry: 'Pantry',
  dairy: 'Dairy',
  meat: 'Meat & Seafood',
  spices: 'Spices',
  frozen: 'Frozen',
  other: 'Other',
};

const categoryOrder: IngredientCategory[] = ['produce', 'meat', 'dairy', 'pantry', 'spices', 'frozen', 'other'];

const slotEmojis: Record<MealSlot, string> = {
  breakfast: '🌅',
  snack: '🍎',
  lunch: '☀️',
  dinner: '🌙',
};

export default async function SharedPage({ params }: SharedPageProps) {
  let shared;
  try {
    shared = await prisma.sharedList.findUnique({
      where: { shareId: params.shareId },
    });
  } catch {
    shared = null;
  }

  if (!shared) {
    notFound();
  }

  const mealPlan: MealPlan = JSON.parse(shared.mealPlan);
  const groceryList: GroceryItem[] = JSON.parse(shared.groceryList);
  const preferences: UserPreferences = JSON.parse(shared.preferences);

  const days = Object.keys(mealPlan.slots);
  const mealSlots: MealSlot[] = ['breakfast', 'snack', 'lunch', 'dinner'];

  // Group grocery items by category
  const grouped: Partial<Record<IngredientCategory, GroceryItem[]>> = {};
  for (const item of groceryList) {
    const cat = item.category as IngredientCategory;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat]!.push(item);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="text-5xl mb-3">🥗</div>
        <h1 className="text-2xl font-bold text-gray-900">Shared Meal Plan</h1>
        <p className="text-gray-500 mt-1 text-sm">
          {mealPlan.days} days · {mealPlan.servingsPerMeal} servings/meal ·{' '}
          {preferences.dietaryRestrictions.join(', ') || 'No restrictions'}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Shared on {new Date(shared.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Meal Plan Summary */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-6">
        <h2 className="font-bold text-gray-900 text-lg mb-4">Meal Plan</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-2 pr-4 text-gray-500 font-medium w-20">Slot</th>
                {days.map((day) => (
                  <th key={day} className="text-center py-2 px-2 text-gray-700 font-semibold min-w-[100px]">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mealSlots.map((slot) => {
                const hasAny = days.some((d) => mealPlan.slots[d]?.[slot]);
                if (!hasAny) return null;
                return (
                  <tr key={slot} className="border-b border-gray-50">
                    <td className="py-2 pr-4 text-gray-500 font-medium capitalize">
                      {slotEmojis[slot]} {slot}
                    </td>
                    {days.map((day) => {
                      const entry = mealPlan.slots[day]?.[slot];
                      return (
                        <td key={day} className="text-center py-2 px-2 text-xs text-gray-600">
                          {entry ? entry.recipeId.replace(/-/g, ' ') : <span className="text-gray-300">—</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grocery List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-8">
        <h2 className="font-bold text-gray-900 text-lg mb-4">
          Grocery List
          <span className="ml-2 text-sm font-normal text-gray-400">({groceryList.length} items)</span>
        </h2>

        <div className="flex flex-col gap-5">
          {categoryOrder
            .filter((cat) => grouped[cat] && grouped[cat]!.length > 0)
            .map((cat) => (
              <div key={cat}>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">{categoryLabels[cat]}</h3>
                <div className="flex flex-col gap-1.5">
                  {grouped[cat]!.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-1.5 px-3 bg-gray-50 rounded-lg text-sm">
                      <span className="text-gray-800">{item.name}</span>
                      <span className="text-gray-500 font-medium">
                        {item.totalQuantity} {item.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center bg-emerald-50 rounded-2xl border border-emerald-200 p-6">
        <p className="text-lg font-bold text-emerald-800 mb-2">Want to create your own plan?</p>
        <p className="text-emerald-700 text-sm mb-4">
          Personalise it with your dietary needs, favourite meal types, and more.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors"
        >
          Create Your Own Plan
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
