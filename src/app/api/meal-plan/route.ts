import { NextRequest, NextResponse } from 'next/server';
import { filterRecipes, generateMealPlan } from '@/lib/recipes';
import { UserPreferences } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const preferences: UserPreferences = body.preferences;

    if (!preferences) {
      return NextResponse.json({ error: 'Preferences are required' }, { status: 400 });
    }

    const recipes = filterRecipes(preferences);
    const mealPlan = generateMealPlan(preferences, recipes);

    return NextResponse.json({ mealPlan, recipes });
  } catch (error) {
    console.error('Error generating meal plan:', error);
    return NextResponse.json({ error: 'Failed to generate meal plan' }, { status: 500 });
  }
}
