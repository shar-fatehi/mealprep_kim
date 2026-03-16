'use client';

import { RecipeSource, UserPreferences } from '@/types';

interface WizardStep3Props {
  preferences: UserPreferences;
  onChange: (prefs: Partial<UserPreferences>) => void;
}

const OPTIONS: { value: RecipeSource; label: string; description: string; emoji: string }[] = [
  { value: 'allrecipes', label: 'AllRecipes', description: 'Community-tested classics', emoji: '📖' },
  { value: 'seriouseats', label: 'Serious Eats', description: 'Science-driven, detailed recipes', emoji: '🔬' },
  { value: 'nytcooking', label: 'NYT Cooking', description: 'Editorial-tested recipes', emoji: '📰' },
  { value: 'bonappetit', label: 'Bon Appétit', description: 'Restaurant-quality home cooking', emoji: '👨‍🍳' },
  { value: 'foodnetwork', label: 'Food Network', description: 'TV-chef favourites', emoji: '📺' },
  { value: 'tasty', label: 'Tasty', description: 'Quick & fun viral recipes', emoji: '🎬' },
  { value: 'budgetbytes', label: 'Budget Bytes', description: 'Affordable, everyday meals', emoji: '💰' },
  { value: 'halfbakedharvest', label: 'Half Baked Harvest', description: 'Beautiful comfort food', emoji: '🌿' },
  { value: 'minimalistbaker', label: 'Minimalist Baker', description: 'Simple plant-forward recipes', emoji: '🫐' },
  { value: 'dontcare', label: "Don't care", description: 'Show recipes from any source', emoji: '🌐' },
];

export default function WizardStep3({ preferences, onChange }: WizardStep3Props) {
  const selected = preferences.recipeSources;

  const toggle = (value: RecipeSource) => {
    if (value === 'dontcare') {
      onChange({ recipeSources: ['dontcare'] });
      return;
    }
    const newSelected = selected.includes(value)
      ? selected.filter((s) => s !== value)
      : [...selected.filter((s) => s !== 'dontcare'), value];
    onChange({ recipeSources: newSelected.length === 0 ? ['dontcare'] : newSelected });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">Recipe Sources</h2>
      <p className="text-gray-500 mb-6 text-center">Where do you prefer your recipes from?</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {OPTIONS.map((option) => {
          const isSelected = selected.includes(option.value);
          const isDontCare = option.value === 'dontcare';

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggle(option.value)}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all duration-150 ${
                isSelected
                  ? isDontCare
                    ? 'border-gray-500 bg-gray-100 text-gray-700'
                    : 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className="text-xl">{option.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${isSelected ? '' : 'text-gray-800'}`}>{option.label}</p>
                <p className={`text-xs mt-0.5 truncate ${isSelected ? 'opacity-80' : 'text-gray-500'}`}>{option.description}</p>
              </div>
              {isSelected && (
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
