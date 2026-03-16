export type DietaryRestriction = 'vegetarian' | 'vegan' | 'pescatarian' | 'keto' | 'paleo' | 'glutenfree' | 'dairyfree' | 'mediterranean' | 'other';

export type MealSlot = 'breakfast' | 'snack' | 'lunch' | 'dinner';

export type MealType = 'rice' | 'noodles' | 'meats' | 'chicken' | 'veggies' | 'soups' | 'salads' | 'casseroles' | 'sandwiches' | 'tacos' | 'pizza' | 'other';

export type RecipeSource = 'allrecipes' | 'seriouseats' | 'nytcooking' | 'bonappetit' | 'foodnetwork' | 'tasty' | 'budgetbytes' | 'halfbakedharvest' | 'minimalistbaker' | 'dontcare' | 'other';

export type IngredientCategory = 'produce' | 'pantry' | 'dairy' | 'meat' | 'spices' | 'frozen' | 'other';

export interface UserPreferences {
  dietaryRestrictions: DietaryRestriction[];
  mealSlots: MealSlot[];
  recipeSources: RecipeSource[];
  mealTypes: MealType[];
  days: number;
  servingsPerMeal: number;
}

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  category: IngredientCategory;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  dietaryTags: DietaryRestriction[];
  mealSlots: MealSlot[];
  mealTypes: MealType[];
  servings: number;
  prepTime: number;
  ingredients: Ingredient[];
  sourceName: string;
  sourceUrl: string;
}

export interface MealPlanSlot {
  recipeId: string;
  locked: boolean;
}

export interface MealPlan {
  days: number;
  servingsPerMeal: number;
  slots: Record<string, Record<MealSlot, MealPlanSlot | null>>;
}

export interface GroceryItem {
  id: string;
  name: string;
  totalQuantity: number;
  unit: string;
  category: IngredientCategory;
  checked: boolean;
  recipeIds: string[];
  recipeNames: string[];
}

export interface SharedListData {
  shareId: string;
  mealPlan: MealPlan;
  groceryList: GroceryItem[];
  preferences: UserPreferences;
  createdAt: string;
}
