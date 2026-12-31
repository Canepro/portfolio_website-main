import nodemailer from 'nodemailer';

// Simple in-memory rate limiter (per-IP) for basic abuse protection
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 5; // max requests per window
const requestLog = new Map(); // ip -> { count, resetAt }

function isRateLimited(ip) {
  const now = Date.now();
  const entry = requestLog.get(ip);
  if (!entry || now > entry.resetAt) {
    requestLog.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

function sanitizeText(input = '') {
  const str = String(input);
  return str.replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

function escapeHtml(input = '') {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function getTrustedBaseUrl() {
  const candidates = [
    // Netlify: deploy previews (preferred when available)
    process.env.DEPLOY_PRIME_URL,
    // Netlify: primary site URL
    process.env.URL,
    // Generic deploy configuration
    process.env.SITE_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    // Legacy / auth-centric env used in some setups
    process.env.NEXTAUTH_URL,
    // Local fallback
    'http://localhost:3000',
  ].filter(Boolean);

  for (const raw of candidates) {
    try {
      const url = new URL(String(raw));
      // Only allow http(s) for internal callbacks.
      if (url.protocol !== 'http:' && url.protocol !== 'https:') continue;
      return url.origin;
    } catch {
      // Ignore invalid candidates.
    }
  }

  return null;
}

async function sendEmail({ name, email, message }) {
  const host = process.env.CONTACT_SMTP_HOST;
  const port = Number(process.env.CONTACT_SMTP_PORT || '587');
  const user = process.env.CONTACT_SMTP_USER;
  const pass = process.env.CONTACT_SMTP_PASS;
  const to = process.env.CONTACT_TO || 'vincentmogah@outlook.com';

  if (!host || !user || !pass) {
    throw new Error('Email not configured');
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `Portfolio Contact <${user}>`,
    to,
    replyTo: email,
    subject: `New message from ${name}`,
    text: message,
    html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
             <p><strong>Email:</strong> ${escapeHtml(email)}</p>
             <p><strong>Message:</strong></p>
             <p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>`,
  });
}

async function submitForm(origin, fields) {
  // Use this build's own Netlify site, never a destination from a visitor.
  const target = new URL('/__forms.html', origin);
  if (target.protocol !== 'https:' || !target.hostname.endsWith('.netlify.app')) {
    throw new Error('Invalid form origin');
  }
  const response = await fetch(target, {
    method: 'POST',
    redirect: 'error',
    body: new URLSearchParams({ 'form-name': 'portfolio-contact', ...fields }),
    signal: AbortSignal.timeout(6500),
  });
  // An unprocessed static file is not a submission receipt.
  if (!response.ok || /<form\b/i.test(await response.text())) {
    console.error('Contact form was not accepted', response.status);
    throw new Error('Form not accepted');
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip =
    req.headers['x-forwarded-for']?.toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  const { name, email, message } = req.body || {};
  if (![name, email, message].every(value => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  if (name.length > 200 || email.length > 320 || message.length > 5000) {
    return res.status(400).json({ error: 'Message or contact details too long' });
  }
  if (!isValidEmail(email.trim()) || sanitizeText(email) !== email.trim() || /[\r\n]/.test(email)) {
    return res.status(400).json({ error: 'Invalid email' });
  }

  const cleanName = sanitizeText(name);
  if (!cleanName) return res.status(400).json({ error: 'Missing name' });
  const fields = {
    name: cleanName,
    email: email.trim(),
    message: message.trim(),
  };
  const origin = process.env.NETLIFY_FORM_ORIGIN;
  try {
    if (origin) await submitForm(origin, fields);
    else await sendEmail(fields);
  } catch (err) {
    // Never log visitor data, mail addresses or raw provider errors.
    const reason = ['EAUTH', 'ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EENVELOPE'].includes(err?.code)
      ? err.code
      : 'delivery_error';
    console.error('Contact delivery failed', origin ? 'forms' : 'smtp', reason);
    return res.status(502).json({ error: 'Failed to send' });
  }

  // A metrics failure must never make a visitor resend an accepted message.
  try {
    const base = origin || getTrustedBaseUrl();
    if (base) {
      await fetch(new URL('/api/metrics', base), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-metrics-secret': process.env.METRICS_POST_SECRET || '',
        },
        signal: AbortSignal.timeout(1000),
        body: JSON.stringify({
          metric_type: 'contact_submission',
          metadata: { method: origin ? 'netlify' : 'email', timestamp: Date.now() },
        }),
      });
    }
  } catch {
    console.warn('Contact metric unavailable');
  }

  return res.status(200).json({ ok: true });
}
