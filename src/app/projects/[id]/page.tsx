import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SmoothScroll } from '@/components/SmoothScroll';
import { WorldCanvas } from '@/components/WorldCanvas';
import { ArchitectureDiagram } from '@/components/ArchitectureDiagram';
import type { SceneId } from '@/lib/formations';
import { FEATURED_PROJECTS, PROFILE } from '@/data/portfolio';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return FEATURED_PROJECTS.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = FEATURED_PROJECTS.find((p) => p.id === id);
  if (!project) return {};
  const title = `${project.title} case study`;
  // Projects without a screenshot fall back to the site card.
  const images = [
    project.image
      ? { url: project.image, alt: project.imageAlt }
      : { url: '/opengraph-image', alt: PROFILE.fullTitle },
  ];
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/projects/${id}` },
    openGraph: {
      type: 'article',
      title,
      description: project.summary,
      url: `/projects/${id}`,
      siteName: PROFILE.name,
      images,
    },
    twitter: { card: 'summary_large_image', title, description: project.summary, images },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const index = FEATURED_PROJECTS.findIndex((p) => p.id === id);
  if (index === -1) notFound();
  const project = FEATURED_PROJECTS[index];
  const next = FEATURED_PROJECTS[(index + 1) % FEATURED_PROJECTS.length];

  return (
    <SmoothScroll>
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <header className="border-b border-[var(--rule)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="font-mono text-xs text-white">
            {PROFILE.name.toLowerCase()}
          </Link>
          <Link href={`/#${project.id}`} className="font-mono text-xs text-[var(--ink-soft)] hover:text-white">
            back to the work
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-14 lg:py-20">
        <p className="text-sm text-[var(--ink-muted)]">
          {project.context} · {project.year}
        </p>
        <h1 className="mt-3 text-[clamp(1.9rem,3.6vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.025em]">
          {project.title}
        </h1>
        <p className="mt-3 max-w-[56ch] text-base leading-[1.6] text-[var(--ink-soft)]">
          {project.subtitle}
        </p>

        {(project.liveUrl || project.repoUrl) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-85"
              >
                Visit the live site ↗
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[var(--rule-strong)] px-6 py-3 text-sm font-medium transition-colors hover:border-[var(--accent)]"
              >
                View source ↗
              </a>
            )}
          </div>
        )}

        <figure className="mt-12">
          {project.image ? (
            <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] border border-[var(--rule)]">
              <Image
                src={project.image}
                alt={project.imageAlt ?? ''}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 1152px) 100vw, 1104px"
                className="object-cover object-top"
              />
            </div>
          ) : (
            <div className="vignette h-[320px] overflow-hidden rounded-[20px] border border-[var(--rule)] sm:h-[520px]">
              <WorldCanvas scene={project.id as SceneId} centred />
            </div>
          )}
          {project.image && (
            <figcaption className="mt-3 text-sm text-[var(--ink-muted)]">
              Screenshot of the live site.
            </figcaption>
          )}
        </figure>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <p className="text-base leading-[1.75] text-[var(--ink-soft)]">{project.overview}</p>
            <h2 className="mt-14 text-xl font-medium tracking-[-0.015em]">
              What I built
            </h2>
            <ul className="mt-6 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
              {project.highlights.map((item) => (
                <li key={item} className="py-4 leading-[1.7] text-[var(--ink-soft)]">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <aside className="space-y-8 text-sm lg:col-span-4">
            <div>
              <h2 className="text-[var(--ink-muted)]">Role</h2>
              <p className="mt-1 text-base">{project.role}</p>
            </div>
            <div>
              <h2 className="text-[var(--ink-muted)]">{project.metricLabel}</h2>
              <p className="mt-1 text-xl font-medium tracking-[-0.015em] text-[var(--accent)]">
                {project.metric}
              </p>
            </div>
            <div>
              <h2 className="text-[var(--ink-muted)]">Stack</h2>
              <p className="mt-1 text-base leading-[1.7]">{project.stack.join(', ')}</p>
            </div>
          </aside>
        </div>

        <section className="mt-20">
          <h2 className="text-xl font-medium tracking-[-0.015em]">
            How it fits together
          </h2>
          <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
            <ArchitectureDiagram id={project.diagram} />
            <ul className="divide-y divide-[var(--rule)] border-y border-[var(--rule)] text-sm text-[var(--ink-soft)]">
              {project.architecture.map((line) => (
                <li key={line} className="py-3.5 leading-[1.65]">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {project.gallery && (
          <section className="mt-20">
            <h2 className="text-xl font-medium tracking-[-0.015em]">
              More screens
            </h2>
            <div className="mt-6 flex flex-col items-start gap-6 md:flex-row">
              {project.gallery.map((shot) => (
                <Image
                  key={shot.src}
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  sizes="(max-width: 768px) 100vw, 800px"
                  style={{ flex: `${shot.width / shot.height} 1 0%` }}
                  className="h-auto w-full min-w-0 rounded-2xl border border-[var(--rule)]"
                />
              ))}
            </div>
          </section>
        )}

        <Link
          href={`/projects/${next.id}`}
          className="group mt-24 block border-t border-[var(--rule)] pt-8"
        >
          <span className="text-sm text-[var(--ink-muted)]">Next project</span>
          <span className="mt-2 block text-[clamp(1.35rem,2.4vw,1.85rem)] font-medium tracking-[-0.02em] transition-colors group-hover:text-[var(--accent)]">
            {next.title} →
          </span>
        </Link>
      </main>
    </div>
    </SmoothScroll>
  );
}
