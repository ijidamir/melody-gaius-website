import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getPublicContent } from '@/lib/content-server';
import { PRIVACY_DEFAULT_BODY, PRIVACY_DEFAULT_EYEBROW, PRIVACY_DEFAULT_HEADING } from '@/lib/privacy-default';
import type { SiteData } from '@/lib/types';

export const dynamic = 'force-dynamic';

function privacyOf(data: SiteData) {
  const row = data.sections.find((s) => s.slug === 'privacy');
  return {
    heading: row?.heading?.trim() || PRIVACY_DEFAULT_HEADING,
    eyebrow: row ? row.eyebrow : PRIVACY_DEFAULT_EYEBROW,
    body: row?.description?.trim() || PRIVACY_DEFAULT_BODY,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getPublicContent();
  const { heading } = privacyOf(data);
  return { title: `${heading} — ${data.settings.name}`, robots: { index: true, follow: true } };
}

function renderBody(body: string, name: string, email: string): ReactNode[] {
  const fill = (text: string) => text.replaceAll('{{name}}', name).replaceAll('{{email}}', email || 'the email address shown in the Connect section of the website');
  return fill(body).split(/\n\s*\n/).map((block, i) => {
    const text = block.trim();
    if (!text) return null;
    if (text.startsWith('## ')) {
      return <h2 key={i} className="mt-12 font-display text-2xl md:text-3xl">{text.slice(3).trim()}</h2>;
    }
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.every((l) => l.startsWith('- '))) {
      return <ul key={i} className="mt-5 list-disc space-y-2 pl-6 marker:text-muted-foreground">{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
    }
    return <p key={i} className="mt-5 whitespace-pre-line">{text}</p>;
  });
}

export default async function PrivacyPage() {
  const { data } = await getPublicContent();
  const { heading, eyebrow, body } = privacyOf(data);
  const s = data.settings;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-6 py-5">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <a href="/" className="font-display text-xl">{s.name}</a>
          <a href="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">← Back to home</a>
        </div>
      </header>
      <main className="px-6 py-14 sm:py-20">
        <article className="mx-auto max-w-3xl">
          {eyebrow ? <p className="text-xs uppercase tracking-[.3em] text-muted-foreground">{eyebrow}</p> : null}
          <h1 className="mt-5 font-display text-5xl leading-tight md:text-6xl">{heading}</h1>
          <div className="text-base leading-relaxed text-muted-foreground [&_h2]:text-foreground">
            {renderBody(body, s.name, s.contact_email)}
          </div>
        </article>
      </main>
      <footer className="border-t border-border px-6 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {s.name}. All rights reserved.
      </footer>
    </div>
  );
}
