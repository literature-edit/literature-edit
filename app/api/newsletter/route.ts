import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { email, formBody } from '@/lib/form-validation';

export async function POST(request: Request) {
  let address: string;
  try {
    const body = await formBody(request);
    address = email(body.email);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Invalid subscription' }, { status: 400 });
  }
  try {
    const client = await clientPromise;
    const subscribers = client.db('literature-edit').collection('subscribers');
    await subscribers.createIndex({ email: 1 }, { unique: true });
    await subscribers.updateOne({ email: address }, { $setOnInsert: { email: address, createdAt: new Date(), consent: 'newsletter-signup' } }, { upsert: true });
    return NextResponse.json({ success: true });
  } catch (error) {
    // Concurrent signups for the same email are still a successful subscription.
    if (error && typeof error === 'object' && 'code' in error && error.code === 11000) return NextResponse.json({ success: true });
    console.error('Unable to save subscription:', error);
    return NextResponse.json({ error: 'Unable to subscribe right now. Please try again.' }, { status: 503 });
  }
}
