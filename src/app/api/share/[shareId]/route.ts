import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: { shareId: string } }
) {
  try {
    const { shareId } = params;

    const shared = await prisma.sharedList.findUnique({
      where: { shareId },
    });

    if (!shared) {
      return NextResponse.json({ error: 'Shared list not found' }, { status: 404 });
    }

    return NextResponse.json({
      shareId: shared.shareId,
      mealPlan: JSON.parse(shared.mealPlan),
      groceryList: JSON.parse(shared.groceryList),
      preferences: JSON.parse(shared.preferences),
      createdAt: shared.createdAt,
    });
  } catch (error) {
    console.error('Error fetching shared list:', error);
    return NextResponse.json({ error: 'Failed to fetch shared list' }, { status: 500 });
  }
}
