'use client';

import { Recipe } from '@/types';

interface RecipeCardProps {
  recipe: Recipe;
  onAddToPlan?: (recipe: Recipe) => void;
  compact?: boolean;
}

const tagColors: Record<string, string> = {
  vegetarian: 'bg-emerald-100 text-emerald-700',
  pescatarian: 'bg-blue-100 text-blue-700',
  keto: 'bg-purple-100 text-purple-700',
  other: 'bg-orange-100 text-orange-700',
};

const tagLabels: Record<string, string> = {
  vegetarian: 'Vegetarian',
  pescatarian: 'Pescatarian',
  keto: 'Keto',
  other: 'Omnivore',
};

export default function RecipeCard({ recipe, onAddToPlan, compact = false }: RecipeCardProps) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow ${compact ? 'p-3' : 'p-4'}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold text-gray-900 truncate ${compact ? 'text-sm' : 'text-base'}`}>
            {recipe.title}
          </h3>
          {!compact && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{recipe.description}</p>
          )}
        </div>
        <span className="text-xs text-gray-400 whitespace-nowrap flex items-center gap-1 flex-shrink-0">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {recipe.prepTime}m
        </span>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mt-2">
        {recipe.dietaryTags.map((tag) => (
          <span
            key={tag}
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${tagColors[tag] ?? 'bg-gray-100 text-gray-600'}`}
          >
            {tagLabels[tag] ?? tag}
          </span>
        ))}
      </div>

      {!compact && (
        <div className="mt-3 flex items-center justify-between">
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gray-400 hover:text-emerald-600 transition-colors flex items-center gap-1"
          >
            {recipe.sourceName}
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>

          {onAddToPlan && (
            <button
              type="button"
              onClick={() => onAddToPlan(recipe)}
              className="text-sm font-medium text-emerald-600 hover:text-emerald-800 flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add to plan
            </button>
          )}
        </div>
      )}
    </div>
  );
}
