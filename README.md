# Meal Planner

A production-ready meal planner and grocery list web app built with Next.js 14, Tailwind CSS, Prisma, and SQLite.

## Features

- 5-step wizard: dietary needs, meal slots, sources, types, days + servings
- AI-style meal plan calendar (lock/swap/remove meals)
- Automatic grocery list with ingredient deduplication and category grouping
- Export grocery list as text or CSV
- Share meal plans via a permanent URL (stored in SQLite)
- DoorDash + Amazon Fresh integration UI (copyable list, deep link)
- Mobile-first responsive design

## Setup

### Prerequisites

- Node.js 18+
- npm 9+

### Install dependencies

```bash
npm install
```

### Set up the database

```bash
npm run db:push
```

This creates `prisma/dev.db` (SQLite). No configuration required.

### Run in development

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### Build for production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                   # Next.js App Router pages + API routes
│   ├── page.tsx           # 5-step wizard
│   ├── plan/page.tsx      # Meal plan calendar
│   ├── grocery/page.tsx   # Grocery list
│   ├── share/[shareId]/   # Read-only shared view (server component)
│   └── api/               # REST endpoints
├── components/
│   ├── wizard/            # WizardStep1–5
│   ├── meal-plan/         # Calendar, MealCell, RecipeCard
│   ├── grocery/           # GroceryList, GroceryItem
│   └── shared/            # ProgressBar, OrderModal
├── lib/
│   ├── db.ts              # Prisma singleton
│   ├── recipes.ts         # 30 recipes + filter/generate logic
│   └── grocery.ts         # Grocery deduplication logic
└── types/index.ts         # Shared TypeScript types
```

## How to Extend Recipe Sources

All recipes live in `src/lib/recipes.ts` in the `ALL_RECIPES` array. To add a new source:

1. Add a new `RecipeSource` value in `src/types/index.ts`:
   ```ts
   export type RecipeSource = '...' | 'mynewsource';
   ```

2. Add the source option in `src/components/wizard/WizardStep3.tsx`:
   ```ts
   { value: 'mynewsource', label: 'My New Source', description: '...', emoji: '📚' }
   ```

3. Map the source name in `src/lib/recipes.ts` inside `filterRecipes()`:
   ```ts
   mynewsource: ['My New Source'],
   ```

4. Add recipes to `ALL_RECIPES` with `sourceName: 'My New Source'`.

No database changes needed — recipes are stored in-memory.

## How to Integrate DoorDash / Amazon Fresh Ordering

The `OrderModal` component (`src/components/shared/OrderModal.tsx`) is the integration point.

### Option A: Deep link with query params

Replace the "Open Platform" link with a pre-filled cart URL:

```ts
// DoorDash grocery search
const items = groceryItems.map(i => encodeURIComponent(i.name)).join(',');
const url = `https://www.doordash.com/grocery/?q=${items}`;

// Amazon Fresh search
const firstItem = groceryItems[0]?.name ?? '';
const url = `https://www.amazon.com/s?i=amazonfresh&k=${encodeURIComponent(firstItem)}`;
```

### Option B: Partner API (DoorDash Drive / Amazon SP-API)

1. Obtain API credentials from DoorDash or Amazon Seller Central.
2. Create a new Next.js API route, e.g., `src/app/api/order/route.ts`.
3. In that route, call the partner API with the grocery list and return an order/cart ID.
4. Update `OrderModal` to call your API route and redirect the user.

Example route skeleton:
```ts
// src/app/api/order/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { items, platform } = await req.json();
  // Call partner API here
  const orderUrl = await createExternalOrder(platform, items);
  return NextResponse.json({ orderUrl });
}
```

## Local Storage Keys

| Key                        | Contents                         |
|---------------------------|----------------------------------|
| `meal-planner-preferences` | `UserPreferences` JSON           |
| `meal-planner-plan`        | `MealPlan` JSON                  |
| `meal-planner-recipes`     | `Recipe[]` JSON (filtered set)   |
| `meal-planner-grocery`     | `GroceryItem[]` JSON with state  |

## Environment Variables

| Variable       | Default              | Description            |
|---------------|----------------------|------------------------|
| `DATABASE_URL` | `file:./prisma/dev.db` | SQLite database path |
