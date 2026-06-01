import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { login, password } = await req.json();

    if (!login || !password) {
      return NextResponse.json({ error: 'Логин и пароль обязательны' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { login } });

    if (!user || user.password !== password) {
      return NextResponse.json({ error: 'Неверный логин или пароль' }, { status: 401 });
    }

    return NextResponse.json({ login: user.login, id: user.id });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}