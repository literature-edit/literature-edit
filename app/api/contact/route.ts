import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { email, formBody, text } from '@/lib/form-validation';

export async function POST(request: Request) {
  let submission;
  try {
    const body = await formBody(request);
    const subject = text(body.subject, 'Area of interest', 100);
    if (!['programmes', 'editing', 'mentorship', 'general'].includes(subject)) throw new Error('Choose a valid area of interest');
    submission = { name: text(body.name, 'Name', 120), email: email(body.email), subject, message: text(body.message, 'Message', 10000) };
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Invalid inquiry' }, { status: 400 });
  }
  try {
    const client = await clientPromise;
    await client.db('literature-edit').collection('inquiries').insertOne({ ...submission, createdAt: new Date() });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Unable to save inquiry:', error);
    return NextResponse.json({ error: 'Unable to receive your inquiry. Please try again or contact us by email.' }, { status: 503 });
  }
}
