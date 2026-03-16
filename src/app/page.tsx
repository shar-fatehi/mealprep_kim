'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserPreferences } from '@/types';
import ProgressBar from '@/components/shared/ProgressBar';
import WizardStep1 from '@/components/wizard/WizardStep1';
import WizardStep2 from '@/components/wizard/WizardStep2';
import WizardStep3 from '@/components/wizard/WizardStep3';
import WizardStep4 from '@/components/wizard/WizardStep4';
import WizardStep5 from '@/components/wizard/WizardStep5';

const DEFAULT_PREFERENCES: UserPreferences = {
  dietaryRestrictions: [],
  mealSlots: ['lunch', 'dinner'],
  recipeSources: ['dontcare'],
  mealTypes: ['other'],
  days: 7,
  servingsPerMeal: 2,
};

const STEP_LABELS = ['Dietary', 'Meals', 'Sources', 'Types', 'Days'];

function validateStep(step: number, prefs: UserPreferences): string | null {
  if (step === 1 && prefs.dietaryRestrictions.length === 0) return 'Please select at least one dietary option.';
  if (step === 2 && prefs.mealSlots.length === 0) return 'Please select at least one meal slot.';
  return null;
}

export default function HomePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('meal-planner-preferences');
      if (saved) {
        setPreferences(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  const updatePreferences = (partial: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const updated = { ...prev, ...partial };
      try {
        localStorage.setItem('meal-planner-preferences', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    setError(null);
  };

  const handleNext = async () => {
    const validationError = validateStep(currentStep, preferences);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (currentStep < 5) {
      setCurrentStep((s) => s + 1);
      setError(null);
      return;
    }

    // Final step — generate plan
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/meal-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences }),
      });

      if (!res.ok) throw new Error('Failed to generate meal plan');

      const data = await res.json();

      localStorage.setItem('meal-planner-plan', JSON.stringify(data.mealPlan));
      localStorage.setItem('meal-planner-recipes', JSON.stringify(data.recipes));
      // Clear old grocery list when regenerating
      localStorage.removeItem('meal-planner-grocery');

      router.push('/plan');
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
      setError(null);
    }
  };

  const handleStartOver = () => {
    localStorage.removeItem('meal-planner-preferences');
    localStorage.removeItem('meal-planner-plan');
    localStorage.removeItem('meal-planner-recipes');
    localStorage.removeItem('meal-planner-grocery');
    setPreferences(DEFAULT_PREFERENCES);
    setCurrentStep(1);
    setError(null);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Hero */}
      {currentStep === 1 && (
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🥗</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Plan your meals in minutes</h1>
          <p className="text-gray-500 text-lg">Answer 5 quick questions and get a personalised meal plan + grocery list.</p>
        </div>
      )}

      {/* Progress */}
      <ProgressBar currentStep={currentStep} totalSteps={5} stepLabels={STEP_LABELS} />

      {/* Step card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mt-4">
        {currentStep === 1 && <WizardStep1 preferences={preferences} onChange={updatePreferences} />}
        {currentStep === 2 && <WizardStep2 preferences={preferences} onChange={updatePreferences} />}
        {currentStep === 3 && <WizardStep3 preferences={preferences} onChange={updatePreferences} />}
        {currentStep === 4 && <WizardStep4 preferences={preferences} onChange={updatePreferences} />}
        {currentStep === 5 && <WizardStep5 preferences={preferences} onChange={updatePreferences} />}

        {/* Error */}
        {error && (
          <p className="mt-4 text-red-500 text-sm flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            {error}
          </p>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-100">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 rounded-xl hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleNext}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-medium text-sm hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating…
                </>
              ) : currentStep === 5 ? (
                <>
                  Generate Plan
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3l14 9-14 9V3z" />
                  </svg>
                </>
              ) : (
                <>
                  Next
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
