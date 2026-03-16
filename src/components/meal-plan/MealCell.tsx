'use client';

import { Recipe, MealPlanSlot } from '@/types';

interface MealCellProps {
  slot: MealPlanSlot | null;
  recipe: Recipe | null;
  dayLabel: string;
  mealSlot: string;
  onSwap: () => void;
  onLock: () => void;
  onRemove: () => void;
  isDragOver?: boolean;
}

const tagColors: Record<string, string> = {
  vegetarian: 'bg-emerald-100 text-emerald-700',
  vegan: 'bg-green-100 text-green-700',
  pescatarian: 'bg-blue-100 text-blue-700',
  keto: 'bg-purple-100 text-purple-700',
  paleo: 'bg-amber-100 text-amber-700',
  glutenfree: 'bg-yellow-100 text-yellow-700',
  dairyfree: 'bg-sky-100 text-sky-700',
  mediterranean: 'bg-teal-100 text-teal-700',
  other: 'bg-orange-100 text-orange-700',
};

export default function MealCell({ slot, recipe, onSwap, onLock, onRemove, isDragOver }: MealCellProps) {
  if (!slot || !recipe) {
    return (
      <div className={`min-h-[100px] rounded-xl border-2 border-dashed flex items-center justify-center p-3 transition-all ${
        isDragOver
          ? 'border-emerald-400 bg-emerald-50'
          : 'border-gray-200 bg-gray-50'
      }`}>
        <p className="text-xs text-center text-gray-400">
          {isDragOver ? '📥 Drop here' : 'Empty'}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`min-h-[100px] rounded-xl border-2 p-3 flex flex-col gap-2 transition-all ${
        slot.locked
          ? 'border-emerald-400 bg-emerald-50'
          : isDragOver
          ? 'border-emerald-300 bg-emerald-50'
          : 'border-gray-200 bg-white hover:border-gray-300'
      }`}
    >
      <div className="flex-1">
        {recipe.sourceUrl ? (
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-sm font-semibold text-gray-900 leading-tight line-clamp-2 hover:text-emerald-600 transition-colors"
          >
            {recipe.title}
          </a>
        ) : (
          <p className="text-sm font-semibold text-gray-900 leading-tight line-clamp-2">{recipe.title}</p>
        )}
        <div className="flex items-center gap-1 mt-1 flex-wrap">
          {recipe.dietaryTags.slice(0, 1).map((tag) => (
            <span key={tag} className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${tagColors[tag] ?? 'bg-gray-100 text-gray-600'}`}>
              {tag}
            </span>
          ))}
          <span className="text-xs text-gray-400 ml-auto">{recipe.prepTime}m</span>
        </div>
        {recipe.sourceName && (
          <p className="text-xs text-gray-400 mt-0.5 truncate">{recipe.sourceName}</p>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 pt-2">
        <div className="flex gap-1">
          <button type="button" onClick={onSwap} disabled={slot.locked} title="Swap recipe"
            className={`p-1 rounded transition-colors ${slot.locked ? 'text-gray-300 cursor-not-allowed' : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'}`}>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <button type="button" onClick={onRemove} disabled={slot.locked} title="Remove"
            className={`p-1 rounded transition-colors ${slot.locked ? 'text-gray-300 cursor-not-allowed' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <button type="button" onClick={onLock} title={slot.locked ? 'Unlock' : 'Lock'}
          className={`p-1 rounded transition-colors ${slot.locked ? 'text-emerald-600 hover:text-emerald-800' : 'text-gray-300 hover:text-emerald-500 hover:bg-emerald-50'}`}>
          {slot.locked ? (
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
