import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }

    const { tariffId } = await request.json();
    const userId = Number(session.user.id);

    const existing = await prisma.purchase.findFirst({
      where: {
        userId,
        tariffId,
      },
    });

    if (existing) {
      return NextResponse.json({ error: 'Тариф уже куплен' }, { status: 400 });
    }

    const purchase = await prisma.purchase.create({
      data: {
        tariffId,
        userId,
      },
      include: {
        tariff: true,
      },
    });

    return NextResponse.json(purchase);
  } catch (error) {
    console.error('Ошибка покупки тарифа:', error);
    return NextResponse.json({ error: 'Не удалось купить тариф' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
    }

    const userId = Number(session.user.id);
    const purchases = await prisma.purchase.findMany({
      where: { userId },
      include: { tariff: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(purchases);
  } catch (error) {
    console.error('Ошибка получения покупок:', error);
    return NextResponse.json({ error: 'Не удалось загрузить покупки' }, { status: 500 });
  }
}