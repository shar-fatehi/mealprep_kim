import { NextRequest, NextResponse } from 'next/server';
import { filterRecipes } from '@/lib/recipes';
import { UserPreferences } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const dietary = searchParams.get('dietary')?.split(',').filter(Boolean) ?? [];
    const slots = searchParams.get('slots')?.split(',').filter(Boolean) ?? [];
    const sources = searchParams.get('sources')?.split(',').filter(Boolean) ?? [];
    const types = searchParams.get('types')?.split(',').filter(Boolean) ?? [];

    const preferences: UserPreferences = {
      dietaryRestrictions: dietary as UserPreferences['dietaryRestrictions'],
      mealSlots: slots as UserPreferences['mealSlots'],
      recipeSources: sources as UserPreferences['recipeSources'],
      mealTypes: types as UserPreferences['mealTypes'],
      days: 7,
      servingsPerMeal: 2,
    };

    const recipes = filterRecipes(preferences);
    return NextResponse.json({ recipes, count: recipes.length });
  } catch (error) {
    console.error('Error fetching recipes:', error);
    return NextResponse.json({ error: 'Failed to fetch recipes' }, { status: 500 });
  }
}
