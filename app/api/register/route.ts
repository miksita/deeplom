import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const { login, email, password, fullName, phone } = await req.json();

  if (!login || !email || !password || !fullName || !phone) {
    return NextResponse.json({ error: 'Все поля обязательны' }, { status: 400 });
  }

  try {
    const user = await prisma.user.create({
      data: { login, email, password, fullName, phone },
    });

    return NextResponse.json({ id: user.id, login: user.login });
  } catch (e) {
    return NextResponse.json({ error: 'Пользователь уже существует' }, { status: 400 });
  }
}