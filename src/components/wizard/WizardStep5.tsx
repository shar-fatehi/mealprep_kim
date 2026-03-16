'use client';

import { UserPreferences } from '@/types';

interface WizardStep5Props {
  preferences: UserPreferences;
  onChange: (prefs: Partial<UserPreferences>) => void;
}

const DAY_PRESETS = [3, 5, 7, 10, 14];
const SERVING_PRESETS = [1, 2, 4, 6, 8];

export default function WizardStep5({ preferences, onChange }: WizardStep5Props) {
  const { days, servingsPerMeal } = preferences;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">Days & Servings</h2>
      <p className="text-gray-500 mb-8 text-center">How many days and how many people are eating?</p>

      {/* Days */}
      <div className="mb-8">
        <label className="block font-semibold text-gray-800 mb-3 text-center">Number of Days</label>

        <div className="flex gap-2 justify-center flex-wrap mb-4">
          {DAY_PRESETS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onChange({ days: d })}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                days === d
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {d} days
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onChange({ days: Math.max(1, days - 1) })}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-lg transition-colors"
          >
            −
          </button>
          <input
            type="number"
            min={1}
            max={14}
            value={days}
            onChange={(e) => {
              const v = parseInt(e.target.value);
              if (!isNaN(v) && v >= 1 && v <= 14) onChange({ days: v });
            }}
            className="w-20 text-center text-2xl font-bold text-emerald-600 border-2 border-gray-200 rounded-xl py-2 focus:outline-none focus:border-emerald-400"
          />
          <button
            type="button"
            onClick={() => onChange({ days: Math.min(14, days + 1) })}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-lg transition-colors"
          >
            +
          </button>
        </div>
      </div>

      {/* Servings */}
      <div>
        <label className="block font-semibold text-gray-800 mb-3 text-center">Servings Per Meal</label>

        <div className="flex gap-2 justify-center flex-wrap mb-4">
          {SERVING_PRESETS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange({ servingsPerMeal: s })}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                servingsPerMeal === s
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s} {s === 1 ? 'person' : 'people'}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onChange({ servingsPerMeal: Math.max(1, servingsPerMeal - 1) })}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-lg transition-colors"
          >
            −
          </button>
          <input
            type="number"
            min={1}
            max={20}
            value={servingsPerMeal}
            onChange={(e) => {
              const v = parseInt(e.target.value);
              if (!isNaN(v) && v >= 1 && v <= 20) onChange({ servingsPerMeal: v });
            }}
            className="w-20 text-center text-2xl font-bold text-emerald-600 border-2 border-gray-200 rounded-xl py-2 focus:outline-none focus:border-emerald-400"
          />
          <button
            type="button"
            onClick={() => onChange({ servingsPerMeal: Math.min(20, servingsPerMeal + 1) })}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold text-lg transition-colors"
          >
            +
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-8 bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
        <p className="text-emerald-800 font-medium text-sm mb-1">Your plan summary</p>
        <p className="text-emerald-700 text-sm">
          <strong>{days} days</strong> × <strong>{preferences.mealSlots.length || 1} meal{preferences.mealSlots.length !== 1 ? 's' : ''}/day</strong> × <strong>{servingsPerMeal} serving{servingsPerMeal !== 1 ? 's' : ''}</strong>
          &nbsp;= <strong>{days * (preferences.mealSlots.length || 1)} total meals</strong>
        </p>
      </div>
    </div>
  );
}
