// app/api/tariffs/buy/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tariffId } = await request.json();

    if (!tariffId) {
      return NextResponse.json({ error: 'Tariff ID is required' }, { status: 400 });
    }

    // Используем транзакцию для атомарности
    const result = await prisma.$transaction(async (tx) => {
      // Получаем пользователя
      const user = await tx.user.findUnique({
        where: { email: session.user.email }
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Получаем тариф
      const tariff = await tx.tariff.findUnique({
        where: { id: tariffId }
      });

      if (!tariff) {
        throw new Error('Tariff not found');
      }

      // Проверяем, не куплен ли уже тариф
      const existingPurchase = await tx.purchase.findUnique({
        where: {
          userId_tariffId: {
            userId: user.id,
            tariffId: tariff.id
          }
        }
      });

      if (existingPurchase) {
        throw new Error('Tariff already purchased');
      }

      // Проверяем баланс
      if (user.balance < tariff.price) {
        throw new Error(`Insufficient balance. Need ${tariff.price}, have ${user.balance}`);
      }

      // Обновляем баланс и создаем покупку
      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          balance: user.balance - tariff.price,
          purchases: {
            create: {
              tariffId: tariff.id
            }
          }
        }
      });

      return {
        success: true,
        newBalance: updatedUser.balance,
        message: `Successfully purchased ${tariff.name}`
      };
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error buying tariff:', error);
    const status = error.message === 'Tariff already purchased' ? 400 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}