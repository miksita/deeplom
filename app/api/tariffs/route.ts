import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tariffs = await prisma.tariff.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' }
    });

    const tariffsWithMapData = tariffs.map(tariff => ({
      ...tariff,
      mapData: JSON.parse(tariff.mapData || '{}')
    }));

    return NextResponse.json(tariffsWithMapData);
  } catch (error) {
    console.error('Error fetching tariffs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}