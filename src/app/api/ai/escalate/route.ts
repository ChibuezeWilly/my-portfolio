import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (!checkRateLimit(`escalate:${ip}`, 3, 60_000).success) return NextResponse.json({ error: 'Please wait before sending another inquiry.' }, { status: 429 });
  try {
    const body = await req.json();
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 254) : '';
    const context = Array.isArray(body.context) ? body.context.slice(-8).map((m: { role?: string; content?: string }) => `${String(m.role || '').slice(0, 12)}: ${String(m.content || '').slice(0, 1000)}`).join('\n') : '';
    if (!question || question.length > 2000 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return NextResponse.json({ error: 'Enter a question (up to 2,000 characters) and a valid email if you want a reply.' }, { status: 400 });
    const recipient = process.env.PORTFOLIO_OWNER_EMAIL;
    const sender = process.env.PORTFOLIO_FROM_EMAIL;
    const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
    if (!recipient || !sender || !password) return NextResponse.json({ error: 'Question forwarding is not configured yet. Please use the contact page.' }, { status: 503 });
    const transporter = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 587, secure: false, requireTLS: true, auth: { user: sender, pass: password } });
    await transporter.sendMail({ from: sender, to: recipient, replyTo: email || undefined, subject: 'Portfolio assistant inquiry', text: `Question: ${question}\n\nVisitor name: ${name || 'Not provided'}\nVisitor email: ${email || 'Not provided'}\n\nConversation:\n${context || 'None'}\n\nReceived: ${new Date().toISOString()}\nPortfolio: ${process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin}` });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'The inquiry could not be forwarded. Please try again later.' }, { status: 502 });
  }
}
