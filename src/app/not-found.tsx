import Link from 'next/link';
import { PROFILE } from '@/data/portfolio';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center px-6 text-center">
      <p className="font-mono-label text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
        Error 404
      </p>
      <h1 className="mt-5 font-editorial text-[clamp(2.4rem,7vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[var(--ink)]">
        This page isn’t <span className="italic text-[var(--accent)]">in production</span>.
      </h1>
      <p className="mt-5 max-w-[48ch] text-[15px] leading-[1.7] text-[var(--ink-soft)]">
        The route you followed doesn’t resolve. Everything worth seeing lives on the main page.
      </p>
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium text-[var(--bg)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
        >
          Back to the portfolio
        </Link>
        <a
          href={`mailto:${PROFILE.email}`}
          className="rounded-full border border-[var(--rule-strong)] bg-[var(--surface)] px-5 py-3 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Email {PROFILE.firstName}
        </a>
      </div>
    </main>
  );
}
