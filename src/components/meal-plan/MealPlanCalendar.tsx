'use client';

import { useState } from 'react';
import { MealPlan, Recipe, MealSlot } from '@/types';
import MealCell from './MealCell';
import RecipeCard from './RecipeCard';

interface MealPlanCalendarProps {
  mealPlan: MealPlan;
  recipes: Recipe[];
  onUpdatePlan: (newPlan: MealPlan) => void;
}

const slotLabels: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  snack: 'Snack',
  lunch: 'Lunch',
  dinner: 'Dinner',
};

const slotEmojis: Record<MealSlot, string> = {
  breakfast: '🌅',
  snack: '🍎',
  lunch: '☀️',
  dinner: '🌙',
};

export default function MealPlanCalendar({ mealPlan, recipes, onUpdatePlan }: MealPlanCalendarProps) {
  const [showSuggested, setShowSuggested] = useState(true);
  const [draggingRecipeId, setDraggingRecipeId] = useState<string | null>(null);
  const [dragOverCell, setDragOverCell] = useState<string | null>(null);
  const [suggestedTab, setSuggestedTab] = useState<MealSlot>('breakfast');

  const recipeMap = new Map<string, Recipe>(recipes.map((r) => [r.id, r]));
  const days = Object.keys(mealPlan.slots);

  const usedSlots = new Set<MealSlot>();
  for (const daySlots of Object.values(mealPlan.slots)) {
    for (const [slot, entry] of Object.entries(daySlots)) {
      if (entry !== null) usedSlots.add(slot as MealSlot);
    }
  }
  const mealSlots = (['breakfast', 'snack', 'lunch', 'dinner'] as MealSlot[]).filter((s) =>
    usedSlots.has(s)
  );

  const placeRecipe = (day: string, slot: MealSlot, recipeId: string) => {
    const current = mealPlan.slots[day]?.[slot];
    if (current?.locked) return;
    const updated: MealPlan = {
      ...mealPlan,
      slots: {
        ...mealPlan.slots,
        [day]: { ...mealPlan.slots[day], [slot]: { recipeId, locked: false } },
      },
    };
    onUpdatePlan(updated);
  };

  const swap = (day: string, slot: MealSlot) => {
    const pool = recipes.filter((r) => r.mealSlots.includes(slot));
    if (pool.length === 0) return;
    const current = mealPlan.slots[day]?.[slot]?.recipeId;
    const others = pool.filter((r) => r.id !== current);
    const next = others.length > 0 ? others[Math.floor(Math.random() * others.length)] : pool[0];
    placeRecipe(day, slot, next.id);
  };

  const toggleLock = (day: string, slot: MealSlot) => {
    const current = mealPlan.slots[day]?.[slot];
    if (!current) return;
    const updated: MealPlan = {
      ...mealPlan,
      slots: {
        ...mealPlan.slots,
        [day]: { ...mealPlan.slots[day], [slot]: { ...current, locked: !current.locked } },
      },
    };
    onUpdatePlan(updated);
  };

  const remove = (day: string, slot: MealSlot) => {
    const updated: MealPlan = {
      ...mealPlan,
      slots: { ...mealPlan.slots, [day]: { ...mealPlan.slots[day], [slot]: null } },
    };
    onUpdatePlan(updated);
  };

  const lockedCount = Object.values(mealPlan.slots).reduce(
    (acc, ds) => acc + Object.values(ds).filter((s) => s?.locked).length, 0
  );
  const totalSlots = Object.values(mealPlan.slots).reduce(
    (acc, ds) => acc + Object.values(ds).filter((s) => s !== null).length, 0
  );

  const draggingRecipe = draggingRecipeId ? recipeMap.get(draggingRecipeId) : null;

  return (
    <div>
      <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
        <span>{mealPlan.days} days</span>
        <span>·</span>
        <span>{totalSlots} meals</span>
        <span>·</span>
        <span>{lockedCount} locked</span>
        {draggingRecipeId && (
          <span className="ml-auto text-emerald-600 font-medium text-xs animate-pulse">
            Drop onto a calendar cell
          </span>
        )}
      </div>

      {/* Calendar grid */}
      <div className="overflow-x-auto pb-2">
        <div style={{ minWidth: `${Math.max(days.length * 140 + 100, 500)}px` }} className="grid">
          {/* Column headers */}
          <div className="grid gap-2 mb-2" style={{ gridTemplateColumns: `100px repeat(${days.length}, 1fr)` }}>
            <div />
            {days.map((day) => (
              <div key={day} className="text-center text-xs font-semibold text-gray-600 px-2 py-1 bg-gray-100 rounded-lg">
                {day}
              </div>
            ))}
          </div>

          {/* Rows per meal slot */}
          {mealSlots.map((slot) => (
            <div key={slot} className="grid gap-2 mb-2" style={{ gridTemplateColumns: `100px repeat(${days.length}, 1fr)` }}>
              <div className="flex items-center gap-1 pr-2">
                <span className="text-base">{slotEmojis[slot]}</span>
                <span className="text-xs font-medium text-gray-600">{slotLabels[slot]}</span>
              </div>

              {days.map((day) => {
                const entry = mealPlan.slots[day]?.[slot] ?? null;
                const recipe = entry ? (recipeMap.get(entry.recipeId) ?? null) : null;
                const cellKey = `${day}-${slot}`;
                const isDragOver = dragOverCell === cellKey;
                const canDrop = draggingRecipe?.mealSlots.includes(slot) && !entry?.locked;

                return (
                  <div
                    key={cellKey}
                    onDragOver={(e) => {
                      if (canDrop) {
                        e.preventDefault();
                        setDragOverCell(cellKey);
                      }
                    }}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        setDragOverCell(null);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const recipeId = e.dataTransfer.getData('recipeId');
                      if (recipeId) placeRecipe(day, slot, recipeId);
                      setDragOverCell(null);
                      setDraggingRecipeId(null);
                    }}
                    className={`rounded-xl transition-all ${isDragOver && canDrop ? 'ring-2 ring-emerald-400 scale-[1.02]' : ''}`}
                  >
                    <MealCell
                      slot={entry}
                      recipe={recipe}
                      dayLabel={day}
                      mealSlot={slot}
                      onSwap={() => swap(day, slot)}
                      onLock={() => toggleLock(day, slot)}
                      onRemove={() => remove(day, slot)}
                      isDragOver={isDragOver && canDrop}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Meals Panel */}
      <div className="mt-6">
        <button
          type="button"
          onClick={() => setShowSuggested(!showSuggested)}
          className="flex items-center gap-2 font-semibold text-gray-800 hover:text-emerald-600 transition-colors mb-3"
        >
          <span>Suggested Meals</span>
          <svg
            className={`w-4 h-4 transition-transform ${showSuggested ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showSuggested && (
          <>
            {/* Slot tabs */}
            <div className="flex gap-1 mb-4 bg-gray-100 p-1 rounded-xl">
              {(['breakfast', 'snack', 'lunch', 'dinner'] as MealSlot[]).map((slot) => {
                const count = recipes.filter((r) => r.mealSlots.includes(slot)).length;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSuggestedTab(slot)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded-lg transition-colors ${
                      suggestedTab === slot
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <span>{slotEmojis[slot]}</span>
                    <span className="hidden sm:inline">{slotLabels[slot]}</span>
                    <span className="text-gray-400 font-normal">({count})</span>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-gray-400 mb-3">Drag a recipe onto a calendar cell, or click "Add to plan"</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recipes.filter((r) => r.mealSlots.includes(suggestedTab)).map((recipe) => (
                <div
                  key={recipe.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('recipeId', recipe.id);
                    e.dataTransfer.effectAllowed = 'move';
                    setDraggingRecipeId(recipe.id);
                  }}
                  onDragEnd={() => {
                    setDraggingRecipeId(null);
                    setDragOverCell(null);
                  }}
                  className={`cursor-grab active:cursor-grabbing transition-opacity ${
                    draggingRecipeId === recipe.id ? 'opacity-50' : ''
                  }`}
                >
                  <RecipeCard
                    recipe={recipe}
                    onAddToPlan={(r) => {
                      for (const day of days) {
                        for (const slot of mealSlots) {
                          if (r.mealSlots.includes(slot) && !mealPlan.slots[day]?.[slot]) {
                            placeRecipe(day, slot, r.id);
                            return;
                          }
                        }
                      }
                    }}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
