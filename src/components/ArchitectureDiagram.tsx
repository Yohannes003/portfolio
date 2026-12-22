import type { DiagramId } from '@/data/portfolio';

interface NodeDef {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  accent?: boolean;
}

interface EdgeDef {
  from: [number, number];
  to: [number, number];
}

const DIAGRAMS: Record<DiagramId, { tag: string; nodes: NodeDef[]; edges: EdgeDef[] }> = {
  hospital: {
    tag: 'SYSTEM / 5 LIVE HOSPITALS',
    nodes: [
      { x: 16, y: 26, w: 108, h: 42, label: 'React / Next.js', sub: 'Web Portal' },
      { x: 16, y: 84, w: 108, h: 42, label: 'Flutter App', sub: 'Mobile Staff' },
      { x: 158, y: 50, w: 112, h: 52, label: 'FastAPI Core', sub: 'JWT + RBAC', accent: true },
      { x: 304, y: 22, w: 100, h: 36, label: 'Hospital Ops' },
      { x: 304, y: 66, w: 100, h: 36, label: 'Pharmacy' },
      { x: 304, y: 110, w: 100, h: 36, label: 'Cashier / Billing' },
      { x: 158, y: 132, w: 112, h: 36, label: 'PostgreSQL + Redis' },
    ],
    edges: [
      { from: [124, 47], to: [158, 70] },
      { from: [124, 105], to: [158, 84] },
      { from: [270, 68], to: [304, 40] },
      { from: [270, 76], to: [304, 84] },
      { from: [270, 84], to: [304, 128] },
      { from: [214, 102], to: [214, 132] },
    ],
  },
  marketpulse: {
    tag: 'PIPELINE / OSINT INGESTION',
    nodes: [
      { x: 16, y: 28, w: 108, h: 40, label: 'News & Records', sub: 'Playwright' },
      { x: 16, y: 88, w: 108, h: 40, label: 'Social Streams', sub: 'Scheduled' },
      { x: 158, y: 54, w: 108, h: 48, label: 'Apache Airflow', sub: 'Dedupe + DAGs', accent: true },
      { x: 300, y: 28, w: 104, h: 44, label: 'Transformers', sub: 'Sentiment NLP' },
      { x: 300, y: 92, w: 104, h: 44, label: 'Next.js UI', sub: 'FastAPI + PG' },
    ],
    edges: [
      { from: [124, 48], to: [158, 72] },
      { from: [124, 108], to: [158, 86] },
      { from: [266, 70], to: [300, 50] },
      { from: [352, 72], to: [352, 92] },
    ],
  },
  pulseboard: {
    tag: 'STREAM / 10,000+ EVENTS PER MIN',
    nodes: [
      { x: 16, y: 54, w: 96, h: 48, label: 'FastAPI Ingest', sub: 'Per-Org Keys' },
      { x: 142, y: 54, w: 112, h: 48, label: 'TimescaleDB', sub: 'Tenant Schemas', accent: true },
      { x: 284, y: 22, w: 120, h: 42, label: 'Alert Engine', sub: 'Threshold Webhooks' },
      { x: 284, y: 92, w: 120, h: 42, label: 'WebSocket UI', sub: 'React + Recharts' },
    ],
    edges: [
      { from: [112, 78], to: [142, 78] },
      { from: [254, 70], to: [284, 43] },
      { from: [254, 86], to: [284, 113] },
    ],
  },
  talentlens: {
    tag: 'RAG / NIGHTLY SYNC',
    nodes: [
      { x: 16, y: 26, w: 100, h: 40, label: 'CVs & JDs', sub: 'Chunk & Embed' },
      { x: 16, y: 88, w: 100, h: 40, label: 'Airflow Jobs', sub: 'Nightly Refresh' },
      { x: 148, y: 54, w: 106, h: 48, label: 'Pinecone Index', sub: 'Vector Store', accent: true },
      { x: 284, y: 26, w: 120, h: 42, label: 'LangChain RAG', sub: 'OpenAI API' },
      { x: 284, y: 90, w: 120, h: 42, label: 'Match Report', sub: 'Cited + Gap Analysis' },
    ],
    edges: [
      { from: [116, 46], to: [148, 70] },
      { from: [116, 108], to: [148, 86] },
      { from: [254, 70], to: [284, 47] },
      { from: [344, 68], to: [344, 90] },
    ],
  },
  sociallens: {
    tag: 'NLP / TOPIC CLUSTERING',
    nodes: [
      { x: 16, y: 54, w: 104, h: 48, label: 'Crawlers', sub: 'Playwright / BS4' },
      { x: 152, y: 26, w: 110, h: 42, label: 'BERT Scoring', sub: 'Sentiment' },
      { x: 152, y: 88, w: 110, h: 42, label: 'NLP Clustering', sub: 'Emerging Topics', accent: true },
      { x: 294, y: 54, w: 110, h: 48, label: 'Trend Views', sub: 'React Windows' },
    ],
    edges: [
      { from: [120, 72], to: [152, 47] },
      { from: [120, 84], to: [152, 109] },
      { from: [262, 47], to: [294, 72] },
      { from: [262, 109], to: [294, 84] },
    ],
  },
};

export function ArchitectureDiagram({ id }: { id: DiagramId }) {
  const spec = DIAGRAMS[id];

  return (
    <div className="theme-surface rounded-xl border border-[var(--rule)] bg-[var(--bg-alt)] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between font-mono-label text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
        <span>{spec.tag}</span>
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
      </div>

      <svg viewBox="0 0 420 184" className="h-auto w-full" role="img" aria-label={spec.tag}>
        <defs>
          <pattern id={`grid-${id}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--rule)" strokeWidth="0.6" />
          </pattern>
          <marker
            id={`arrow-${id}`}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 7 4 L 0 7" fill="none" stroke="var(--ink-muted)" strokeWidth="1.2" />
          </marker>
        </defs>
        <rect width="420" height="184" fill={`url(#grid-${id})`} rx="6" />

        {spec.edges.map((edge, idx) => (
          <line
            key={idx}
            x1={edge.from[0]}
            y1={edge.from[1]}
            x2={edge.to[0]}
            y2={edge.to[1]}
            stroke="var(--ink-muted)"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            markerEnd={`url(#arrow-${id})`}
          />
        ))}

        {spec.nodes.map((node) => (
          <g key={node.label}>
            <rect
              x={node.x}
              y={node.y}
              width={node.w}
              height={node.h}
              rx="6"
              fill={node.accent ? 'var(--accent)' : 'var(--surface)'}
              stroke={node.accent ? 'var(--accent)' : 'var(--rule-strong)'}
              strokeWidth="1"
            />
            <text
              x={node.x + node.w / 2}
              y={node.y + (node.sub ? node.h / 2 - 2 : node.h / 2 + 4)}
              textAnchor="middle"
              fill={node.accent ? 'var(--accent-ink)' : 'var(--ink)'}
              fontSize="10.2"
              fontWeight="600"
              fontFamily="var(--font-ibm-plex-mono), monospace"
            >
              {node.label}
            </text>
            {node.sub && (
              <text
                x={node.x + node.w / 2}
                y={node.y + node.h / 2 + 11.5}
                textAnchor="middle"
                fill={node.accent ? 'var(--accent-ink)' : 'var(--ink-muted)'}
                fontSize="8.3"
                opacity={node.accent ? 0.85 : 1}
                fontFamily="var(--font-ibm-plex-mono), monospace"
              >
                {node.sub}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
