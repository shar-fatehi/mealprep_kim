'use client';

import { DietaryRestriction, UserPreferences } from '@/types';

interface WizardStep1Props {
  preferences: UserPreferences;
  onChange: (prefs: Partial<UserPreferences>) => void;
}

const OPTIONS: { value: DietaryRestriction; label: string; description: string; emoji: string; color: string }[] = [
  { value: 'vegetarian', label: 'Vegetarian', description: 'No meat or seafood', emoji: '🥦', color: 'emerald' },
  { value: 'vegan', label: 'Vegan', description: 'No animal products', emoji: '🌱', color: 'green' },
  { value: 'pescatarian', label: 'Pescatarian', description: 'Fish & seafood, no meat', emoji: '🐟', color: 'blue' },
  { value: 'mediterranean', label: 'Mediterranean', description: 'Olive oil, veggies, fish', emoji: '🫒', color: 'teal' },
  { value: 'keto', label: 'Keto', description: 'Low-carb, high-fat', emoji: '🥑', color: 'purple' },
  { value: 'paleo', label: 'Paleo', description: 'Whole foods, no grains', emoji: '🍖', color: 'amber' },
  { value: 'glutenfree', label: 'Gluten-Free', description: 'No wheat, barley, rye', emoji: '🌾', color: 'yellow' },
  { value: 'dairyfree', label: 'Dairy-Free', description: 'No milk or dairy products', emoji: '🥛', color: 'sky' },
  { value: 'other', label: 'No restrictions', description: 'Eat everything!', emoji: '🍽️', color: 'orange' },
];

const colorMap: Record<string, string> = {
  emerald: 'border-emerald-500 bg-emerald-50 text-emerald-700',
  green: 'border-green-500 bg-green-50 text-green-700',
  blue: 'border-blue-500 bg-blue-50 text-blue-700',
  teal: 'border-teal-500 bg-teal-50 text-teal-700',
  purple: 'border-purple-500 bg-purple-50 text-purple-700',
  amber: 'border-amber-500 bg-amber-50 text-amber-700',
  yellow: 'border-yellow-500 bg-yellow-50 text-yellow-700',
  sky: 'border-sky-500 bg-sky-50 text-sky-700',
  orange: 'border-orange-500 bg-orange-50 text-orange-700',
};

export default function WizardStep1({ preferences, onChange }: WizardStep1Props) {
  const selected = preferences.dietaryRestrictions;

  const toggle = (value: DietaryRestriction) => {
    if (value === 'other') {
      onChange({ dietaryRestrictions: ['other'] });
      return;
    }
    const newSelected = selected.includes(value)
      ? selected.filter((d) => d !== value)
      : [...selected.filter((d) => d !== 'other'), value];
    onChange({ dietaryRestrictions: newSelected });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">Dietary Needs</h2>
      <p className="text-gray-500 mb-6 text-center">Select all that apply. We'll filter recipes accordingly.</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {OPTIONS.map((option) => {
          const isSelected = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggle(option.value)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center transition-all duration-150 ${
                isSelected
                  ? colorMap[option.color]
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className="text-3xl">{option.emoji}</span>
              <div>
                <p className={`font-semibold text-sm ${isSelected ? '' : 'text-gray-800'}`}>{option.label}</p>
                <p className={`text-xs mt-0.5 ${isSelected ? 'opacity-75' : 'text-gray-400'}`}>{option.description}</p>
              </div>
              {isSelected && (
                <div className="absolute top-2 right-2 hidden">✓</div>
              )}
            </button>
          );
        })}
      </div>

      {selected.length === 0 && (
        <p className="text-amber-600 text-sm mt-4 flex items-center justify-center gap-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Please select at least one option.
        </p>
      )}
    </div>
  );
}
