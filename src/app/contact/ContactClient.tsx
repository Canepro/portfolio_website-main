'use client';

import React, { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';

import { analytics } from '@/lib/analytics';
import { profile } from '@/content/profile';
import { safeExternalHref } from '@/lib/url';
import { PageShell } from '@/components/layout/PageShell';
import { SectionCard } from '@/components/layout/SectionCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type FormStatus = 'idle' | 'loading' | 'success' | 'error' | 'invalid' | 'busy';

interface ContactForm {
  name: string;
  email: string;
  message: string;
}

export default function ContactClient() {
  const [status, setStatus] = useState<FormStatus>('idle');
  const [form, setForm] = useState<ContactForm>({ name: '', email: '', message: '' });
  const statusRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (status !== 'idle' && status !== 'loading') {
      statusRef.current?.focus();
    }
  }, [status]);

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (status !== 'idle') setStatus('idle');
    setForm(f => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'loading') return;
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.status === 400 || res.status === 429) {
        setStatus(res.status === 400 ? 'invalid' : 'busy');
        return;
      }
      if (!res.ok || (await res.json()).ok !== true) throw new Error('Failed');
      setStatus('success');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
      return;
    }
    analytics.trackContactSubmission();
  };

  return (
    <PageShell
      displayTitle
      width="narrow"
      title="Contact"
      description="Send a message below. A repo link, job description, or error log helps."
    >
      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
        <a href={`mailto:${profile.email}`} className="break-all underline underline-offset-4">
          {profile.email}
        </a>
        <a href="/cv/Vincent-Mogah-CV.pdf" download className="underline underline-offset-4">
          Download CV
        </a>
        {safeExternalHref(profile.links.linkedin) ? (
          <a
            href={safeExternalHref(profile.links.linkedin)}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            LinkedIn
          </a>
        ) : null}
      </div>
      <SectionCard className="mt-10" padding="lg">
        <form
          method="post"
          action="/api/contact"
          onSubmit={onSubmit}
          className="grid gap-5"
          aria-describedby="contact-form-status"
        >
          <div>
            <label htmlFor="contact-name" className="text-sm font-medium">
              Name
            </label>
            <Input
              id="contact-name"
              required
              type="text"
              name="name"
              maxLength={200}
              readOnly={status === 'loading'}
              autoComplete="name"
              value={form.name}
              onChange={onChange}
              placeholder="Your name"
              className="mt-2 h-11"
            />
          </div>

          <div>
            <label htmlFor="contact-email" className="text-sm font-medium">
              Email
            </label>
            <Input
              id="contact-email"
              required
              type="email"
              name="email"
              maxLength={320}
              readOnly={status === 'loading'}
              autoComplete="email"
              value={form.email}
              onChange={onChange}
              placeholder="you@company.com"
              className="mt-2 h-11"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="text-sm font-medium">
              Message
            </label>
            <Textarea
              id="contact-message"
              required
              name="message"
              maxLength={5000}
              readOnly={status === 'loading'}
              value={form.message}
              onChange={onChange}
              placeholder="What are you working on, and how can I help?"
              rows={6}
              className="mt-2"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="accent" type="submit" disabled={status === 'loading'}>
              {status === 'loading' ? 'Sending…' : 'Send message'}
            </Button>
          </div>

          <div id="contact-form-status" aria-live="polite" aria-atomic="true">
            {status === 'success' ? (
              <p
                ref={statusRef}
                tabIndex={-1}
                role="status"
                className="text-sm text-[color:var(--color-accent)] outline-none"
              >
                Thanks. Your message has been received.
              </p>
            ) : null}
            {status === 'error' || status === 'invalid' || status === 'busy' ? (
              <p
                ref={statusRef}
                tabIndex={-1}
                role="alert"
                className="text-sm text-destructive outline-none"
              >
                {status === 'invalid' && 'Check your name, email address and message, or '}
                {status === 'busy' && 'Too many attempts. Try again in a minute or '}
                {status === 'error' &&
                  'Delivery is unconfirmed. Your message is still here. Copy it and '}
                <a className="underline underline-offset-4" href={`mailto:${profile.email}`}>
                  email Vincent directly
                </a>
                .
              </p>
            ) : null}
          </div>
        </form>
      </SectionCard>
    </PageShell>
  );
}
