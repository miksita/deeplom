import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export default function handler(req: NextRequest) {
  return NextResponse.next();
}