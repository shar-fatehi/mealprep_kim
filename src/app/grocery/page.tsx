'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { MealPlan, Recipe, GroceryItem, UserPreferences, MealSlot } from '@/types';
import { buildGroceryList } from '@/lib/grocery';
import GroceryList from '@/components/grocery/GroceryList';

export interface PlanRecipeEntry {
  id: string;
  title: string;
  sourceUrl: string;
  sourceName: string;
  appearances: string[];
}

function buildPlanRecipes(mealPlan: MealPlan, recipeMap: Map<string, Recipe>): PlanRecipeEntry[] {
  const map = new Map<string, PlanRecipeEntry>();
  for (const [day, daySlots] of Object.entries(mealPlan.slots)) {
    for (const [slot, entry] of Object.entries(daySlots)) {
      if (!entry) continue;
      const recipe = recipeMap.get(entry.recipeId);
      if (!recipe) continue;
      const label = `${day} ${slot.charAt(0).toUpperCase() + slot.slice(1)}`;
      if (map.has(recipe.id)) {
        map.get(recipe.id)!.appearances.push(label);
      } else {
        map.set(recipe.id, {
          id: recipe.id,
          title: recipe.title,
          sourceUrl: recipe.sourceUrl,
          sourceName: recipe.sourceName,
          appearances: [label],
        });
      }
    }
  }
  return Array.from(map.values());
}

export default function GroceryPage() {
  const router = useRouter();
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);
  const [planRecipes, setPlanRecipes] = useState<PlanRecipeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | undefined>();
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    try {
      const savedPlan = localStorage.getItem('meal-planner-plan');
      const savedRecipes = localStorage.getItem('meal-planner-recipes');
      const savedPrefs = localStorage.getItem('meal-planner-preferences');

      if (!savedPlan || !savedRecipes) { setLoading(false); return; }

      const mealPlan: MealPlan = JSON.parse(savedPlan);
      const recipes: Recipe[] = JSON.parse(savedRecipes);
      const prefs: UserPreferences | null = savedPrefs ? JSON.parse(savedPrefs) : null;
      const recipeMap = new Map(recipes.map((r) => [r.id, r]));

      // Build plan recipe list
      setPlanRecipes(buildPlanRecipes(mealPlan, recipeMap));

      const savedGrocery = localStorage.getItem('meal-planner-grocery');
      if (savedGrocery) {
        setGroceryItems(JSON.parse(savedGrocery));
      } else {
        const items = buildGroceryList(mealPlan, recipes, prefs?.servingsPerMeal ?? mealPlan.servingsPerMeal);
        setGroceryItems(items);
        localStorage.setItem('meal-planner-grocery', JSON.stringify(items));
      }
    } catch {
      setError('Could not build your grocery list. Please go back to your plan.');
    } finally {
      setLoading(false);
    }
  }, []);

  const persistItems = useCallback((items: GroceryItem[]) => {
    setGroceryItems(items);
    localStorage.setItem('meal-planner-grocery', JSON.stringify(items));
  }, []);

  const handleToggle = (id: string) => {
    persistItems(groceryItems.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)));
  };

  const handleEdit = (id: string, quantity: number) => {
    persistItems(groceryItems.map((item) => (item.id === id ? { ...item, totalQuantity: quantity } : item)));
  };

  const handleClearChecked = () => {
    persistItems(groceryItems.map((item) => ({ ...item, checked: false })));
  };

  const handleShare = async () => {
    setIsSharing(true);
    setError(null);
    try {
      const savedPlan = localStorage.getItem('meal-planner-plan');
      const savedPrefs = localStorage.getItem('meal-planner-preferences');
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mealPlan: savedPlan ? JSON.parse(savedPlan) : {},
          groceryList: groceryItems,
          preferences: savedPrefs ? JSON.parse(savedPrefs) : {},
        }),
      });
      if (!res.ok) throw new Error('Failed to create share link');
      const data = await res.json();
      setShareUrl(data.shareUrl);
    } catch {
      setError('Failed to create share link. Please try again.');
    } finally {
      setIsSharing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🛒</div>
        <p className="text-gray-500">Building your grocery list…</p>
      </div>
    );
  }

  if (groceryItems.length === 0 && !loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">No grocery list yet</h2>
        <p className="text-gray-500 mb-6">Create a meal plan first to generate your grocery list.</p>
        <button type="button" onClick={() => router.push('/plan')}
          className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors">
          Go to Meal Plan
        </button>
      </div>
    );
  }

  const checkedCount = groceryItems.filter((i) => i.checked).length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Grocery List</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {checkedCount} of {groceryItems.length} items to get · {new Set(groceryItems.map((i) => i.category)).size} categories
          </p>
        </div>
        <button type="button" onClick={() => router.push('/plan')}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Plan
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <GroceryList
          items={groceryItems}
          planRecipes={planRecipes}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onClearChecked={handleClearChecked}
          onShare={handleShare}
          shareUrl={shareUrl}
          isSharing={isSharing}
        />
      </div>
    </div>
  );
}
