import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import clientPromise from '@/lib/mongodb';
import { verifySessionToken } from '@/lib/auth';

export async function GET() {
  const session = (await cookies()).get('session')?.value;
  if (!session || !verifySessionToken(session)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const db = (await clientPromise).db('literature-edit');
    const [inquiries, subscribers] = await Promise.all([
      db.collection('inquiries').find({}).sort({ createdAt: -1 }).limit(100).toArray(),
      db.collection('subscribers').find({}).sort({ createdAt: -1 }).limit(100).toArray(),
    ]);
    return NextResponse.json({ inquiries, subscribers }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Unable to load submissions:', error);
    return NextResponse.json({ error: 'Unable to load inquiries and subscribers' }, { status: 503 });
  }
}
