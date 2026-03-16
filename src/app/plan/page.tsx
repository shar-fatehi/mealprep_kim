'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MealPlan, Recipe, UserPreferences, MealSlot } from '@/types';
import { filterRecipes, generateMealPlan } from '@/lib/recipes';
import MealPlanCalendar from '@/components/meal-plan/MealPlanCalendar';

export default function PlanPage() {
  const router = useRouter();
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedPlan = localStorage.getItem('meal-planner-plan');
      const savedRecipes = localStorage.getItem('meal-planner-recipes');
      const savedPrefs = localStorage.getItem('meal-planner-preferences');

      if (savedPlan) setMealPlan(JSON.parse(savedPlan));
      if (savedRecipes) setRecipes(JSON.parse(savedRecipes));
      if (savedPrefs) setPreferences(JSON.parse(savedPrefs));
    } catch {
      setError('Could not load your meal plan. Please start over.');
    } finally {
      setLoading(false);
    }
  }, []);

  const savePlan = (newPlan: MealPlan) => {
    setMealPlan(newPlan);
    localStorage.setItem('meal-planner-plan', JSON.stringify(newPlan));
    // Clear stale grocery list
    localStorage.removeItem('meal-planner-grocery');
  };

  const regenerate = () => {
    if (!preferences || !mealPlan) return;
    setRegenerating(true);
    setError(null);

    try {
      const freshRecipes = filterRecipes(preferences);
      const newPlan = generateMealPlan(preferences, freshRecipes);

      // Preserve locked slots from current plan
      const mergedSlots = { ...newPlan.slots };
      for (const [day, daySlots] of Object.entries(mealPlan.slots)) {
        if (!mergedSlots[day]) continue;
        for (const [slot, slotData] of Object.entries(daySlots)) {
          if (slotData?.locked) {
            mergedSlots[day] = { ...mergedSlots[day], [slot as MealSlot]: slotData };
          }
        }
      }

      const updatedPlan: MealPlan = { ...newPlan, slots: mergedSlots };
      setMealPlan(updatedPlan);
      setRecipes(freshRecipes);
      localStorage.setItem('meal-planner-plan', JSON.stringify(updatedPlan));
      localStorage.setItem('meal-planner-recipes', JSON.stringify(freshRecipes));
      localStorage.removeItem('meal-planner-grocery');
    } catch {
      setError('Failed to regenerate plan. Please try again.');
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">⏳</div>
        <p className="text-gray-500">Loading your meal plan…</p>
      </div>
    );
  }

  if (!mealPlan || recipes.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">📋</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">No meal plan yet</h2>
        <p className="text-gray-500 mb-6">Complete the preferences wizard to generate your personalised plan.</p>
        <button
          type="button"
          onClick={() => router.push('/')}
          className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors"
        >
          Start the Wizard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Meal Plan</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {mealPlan.days} days · {mealPlan.servingsPerMeal} serving{mealPlan.servingsPerMeal !== 1 ? 's' : ''} per meal
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Back to Preferences
          </button>

          <button
            type="button"
            onClick={regenerate}
            disabled={regenerating}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {regenerating ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Regenerating…
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Regenerate
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => router.push('/grocery')}
            className="flex items-center gap-2 px-5 py-2 bg-emerald-600 text-white rounded-xl font-medium text-sm hover:bg-emerald-700 transition-colors"
          >
            Grocery List
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Calendar */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <MealPlanCalendar
          mealPlan={mealPlan}
          recipes={recipes}
          onUpdatePlan={savePlan}
        />
      </div>

      {/* CTA */}
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => router.push('/grocery')}
          className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
        >
          Next: Build Grocery List
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
