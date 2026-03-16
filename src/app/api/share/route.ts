import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mealPlan, groceryList, preferences } = body;

    if (!mealPlan || !groceryList || !preferences) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const shareId = uuidv4().replace(/-/g, '').slice(0, 12);

    const shared = await prisma.sharedList.create({
      data: {
        shareId,
        mealPlan: JSON.stringify(mealPlan),
        groceryList: JSON.stringify(groceryList),
        preferences: JSON.stringify(preferences),
      },
    });

    const baseUrl = request.headers.get('origin') || '';
    const shareUrl = `${baseUrl}/share/${shared.shareId}`;

    return NextResponse.json({ shareId: shared.shareId, shareUrl });
  } catch (error) {
    console.error('Error creating share:', error);
    return NextResponse.json({ error: 'Failed to create share link' }, { status: 500 });
  }
}
