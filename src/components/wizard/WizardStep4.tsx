'use client';

import { MealType, UserPreferences } from '@/types';

interface WizardStep4Props {
  preferences: UserPreferences;
  onChange: (prefs: Partial<UserPreferences>) => void;
}

const OPTIONS: { value: MealType; label: string; description: string; emoji: string }[] = [
  { value: 'rice', label: 'Rice dishes', description: 'Fried rice, bowls, risotto', emoji: '🍚' },
  { value: 'noodles', label: 'Noodles & Pasta', description: 'Lo mein, spaghetti, ramen', emoji: '🍝' },
  { value: 'meats', label: 'Meats', description: 'Beef, pork, lamb', emoji: '🥩' },
  { value: 'chicken', label: 'Chicken', description: 'Grilled, roasted, stir-fried', emoji: '🍗' },
  { value: 'veggies', label: 'Veggies', description: 'Plant-forward dishes', emoji: '🥦' },
  { value: 'soups', label: 'Soups & Stews', description: 'Broth, chowder, chili', emoji: '🍲' },
  { value: 'salads', label: 'Salads', description: 'Fresh, hearty salad bowls', emoji: '🥗' },
  { value: 'casseroles', label: 'Casseroles', description: 'Baked comfort dishes', emoji: '🥘' },
  { value: 'sandwiches', label: 'Sandwiches & Wraps', description: 'Handheld meals', emoji: '🥪' },
  { value: 'tacos', label: 'Tacos & Burritos', description: 'Mexican-inspired', emoji: '🌮' },
  { value: 'pizza', label: 'Pizza & Flatbreads', description: 'Oven-baked favourites', emoji: '🍕' },
  { value: 'other', label: 'Anything goes', description: 'Show me all types', emoji: '🌈' },
];

export default function WizardStep4({ preferences, onChange }: WizardStep4Props) {
  const selected = preferences.mealTypes;

  const toggle = (value: MealType) => {
    if (value === 'other') {
      onChange({ mealTypes: ['other'] });
      return;
    }
    const newSelected = selected.includes(value)
      ? selected.filter((t) => t !== value)
      : [...selected.filter((t) => t !== 'other'), value];
    onChange({ mealTypes: newSelected.length === 0 ? ['other'] : newSelected });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">Meal Types</h2>
      <p className="text-gray-500 mb-6 text-center">What kinds of meals do you enjoy? Select all that apply.</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {OPTIONS.map((option) => {
          const isSelected = selected.includes(option.value);
          const isWild = option.value === 'other';

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggle(option.value)}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 text-center transition-all duration-150 ${
                isSelected
                  ? isWild
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                    : 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className="text-2xl">{option.emoji}</span>
              <div>
                <p className={`font-semibold text-xs ${isSelected ? '' : 'text-gray-800'}`}>{option.label}</p>
                <p className={`text-xs mt-0.5 ${isSelected ? 'opacity-75' : 'text-gray-400'}`}>{option.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
