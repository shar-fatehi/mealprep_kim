'use client';

import { MealSlot, UserPreferences } from '@/types';

interface WizardStep2Props {
  preferences: UserPreferences;
  onChange: (prefs: Partial<UserPreferences>) => void;
}

const OPTIONS: { value: MealSlot; label: string; description: string; emoji: string }[] = [
  { value: 'breakfast', label: 'Breakfast', description: 'Morning meal to start the day', emoji: '🌅' },
  { value: 'snack', label: 'Snack', description: 'Light bites between meals', emoji: '🍎' },
  { value: 'lunch', label: 'Lunch', description: 'Midday meal', emoji: '☀️' },
  { value: 'dinner', label: 'Dinner', description: 'Evening main meal', emoji: '🌙' },
];

export default function WizardStep2({ preferences, onChange }: WizardStep2Props) {
  const selected = preferences.mealSlots;

  const toggle = (value: MealSlot) => {
    const newSelected = selected.includes(value)
      ? selected.filter((s) => s !== value)
      : [...selected, value];
    onChange({ mealSlots: newSelected });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">Meal Slots</h2>
      <p className="text-gray-500 mb-6 text-center">Which meals do you want to plan for each day?</p>

      <div className="flex flex-col gap-3">
        {OPTIONS.map((option) => {
          const isSelected = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggle(option.value)}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-150 ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <span className="text-3xl">{option.emoji}</span>
              <div className="flex-1">
                <p className={`font-semibold ${isSelected ? 'text-emerald-700' : 'text-gray-800'}`}>
                  {option.label}
                </p>
                <p className="text-sm text-gray-500 mt-0.5">{option.description}</p>
              </div>
              <div
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                  isSelected ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'
                }`}
              >
                {isSelected && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {selected.length === 0 && (
        <p className="text-amber-600 text-sm mt-4 flex items-center justify-center gap-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Please select at least one meal slot.
        </p>
      )}
    </div>
  );
}
