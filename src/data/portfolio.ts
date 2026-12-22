export type DiagramId =
  | 'hospital'
  | 'marketpulse'
  | 'pulseboard'
  | 'talentlens'
  | 'sociallens';

export type ProjectCategory = 'All' | 'Healthcare' | 'OSINT & Data' | 'AI & RAG' | 'Analytics';

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  role: string;
  context: string;
  metric: string;
  metricLabel: string;
  diagram: DiagramId;
  image: string;
  imageAlt: string;
  summary: string;
  overview: string;
  highlights: string[];
  architecture: string[];
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  type: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface ArchiveItem {
  title: string;
  domain: string;
  summary: string;
  stack: string[];
}

export const PROFILE = {
  name: 'Yohannes Getu',
  fullTitle: 'Yohannes Getu — Senior Full-Stack Developer',
  firstName: 'Yohannes',
  lastName: 'Getu',
  role: 'Senior Full-Stack Developer',
  location: 'Addis Ababa, Ethiopia',
  timezone: 'EAT (UTC+3)',
  remoteStatus: 'Open to Remote Work',
  email: 'yohannes.g3tu@gmail.com',
  phone: '+251 967 821 854',
  phoneHref: '+251967821854',
  githubUrl: 'https://github.com/yohannes003',
  githubHandle: 'github.com/yohannes003',
  linkedinUrl: 'https://www.linkedin.com/in/yohannes-getu-130720238',
  linkedinHandle: 'linkedin.com/in/yohannes-getu-130720238',
  resumeUrl: '/Yohannes_Getu_Resume.pdf',
  siteUrl: 'https://yohannes-getu.vercel.app',
  headline: 'I am Yohannes Getu, a senior full-stack developer.',
  bio: 'I specialize in designing and delivering production backend systems, distributed APIs, data pipelines, and modern web and mobile applications across healthcare, national intelligence, and logistics. Based in Addis Ababa, Ethiopia, I work remotely across time zones and take ownership of software from architecture through deployment.',
  education: {
    degree: 'B.Sc. in Computer Science',
    institution: "St. Mary's University",
    location: 'Addis Ababa, Ethiopia',
    period: '2022 – 2026',
    gpa: '3.68 / 4.0',
  },
} as const;

export const PROOF_METRICS = [
  { value: '5+ yrs', label: 'Production backend & full-stack delivery' },
  { value: '5 hospitals', label: 'Live unified platform at BLULABS' },
  { value: '50%+', label: 'Faster analyst turnaround at INSA' },
  { value: '10k+/min', label: 'Time-series ingestion in PulseBoard' },
] as const;

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Healthcare',
  'OSINT & Data',
  'AI & RAG',
  'Analytics',
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 'hospital-platform',
    number: '01',
    title: 'Multi-Hospital Care Platform',
    subtitle: 'Unified operations, pharmacy & billing across 5 live sites',
    category: 'Healthcare',
    year: '2020–2025',
    role: 'Full-Stack & Mobile Developer',
    context: 'BLULABS',
    metric: '5 sites',
    metricLabel: 'Live in production',
    diagram: 'hospital',
    image: '/projects/hospital-platform.jpg',
    imageAlt: 'Multi-hospital management web and mobile platform displayed on clean studio hardware',
    summary:
      'Built from scratch across web and Flutter mobile — unifying hospital operations, pharmacy management, and cashier/billing on one shared codebase.',
    overview:
      'Designed and shipped a unified Healthcare Management System running across 5 hospitals with doctors, pharmacists, cashiers, and administrators relying on it daily. All deployments run from a single codebase with hospital-specific configuration.',
    highlights: [
      'Decoupled three distinct domains (hospital ops, pharmacy, billing) at the API layer while sharing a consistent patient and billing data layer.',
      'Shipped a Flutter mobile app alongside the React/Next.js web app so staff access real-time records, prescriptions, and inventory with zero sync drift.',
      'Stabilized clinical peak loads using async processing, Redis caching on hot endpoints, and targeted PostgreSQL query optimization.',
      'Implemented JWT authentication and full RBAC covering every role across all 5 deployments.',
    ],
    architecture: [
      'Clients: React / Next.js web portal + Flutter mobile app sharing REST contracts',
      'API Layer: FastAPI microservices decoupled per operational domain',
      'Data & Cache: PostgreSQL relational core + Redis hot-endpoint cache',
      'Access Control: JWT auth + role-based permissions per hospital deployment',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'React', 'Next.js', 'Flutter', 'JWT'],
  },
  {
    id: 'marketpulse',
    number: '02',
    title: 'MarketPulse',
    subtitle: 'Full-stack OSINT & transformer sentiment pipeline',
    category: 'OSINT & Data',
    year: '2025',
    role: 'Full-Stack & ML Engineer',
    context: 'Selected Project',
    metric: 'Automated',
    metricLabel: 'Airflow orchestration',
    diagram: 'marketpulse',
    image: '/projects/marketpulse.jpg',
    imageAlt: 'MarketPulse OSINT intelligence dashboard showing trend lines and global signal sources',
    summary:
      'Continuously scrapes news sites, social feeds, and public records, scores sentiment with fine-tuned transformers, and surfaces trends in a React dashboard.',
    overview:
      'An end-to-end open-source intelligence platform turning noisy public sources into structured, deduplicated trend signals for faster review.',
    highlights: [
      'Built automated scraping pipelines with Playwright covering news outlets, social media, and public records.',
      'Enriched incoming records through fine-tuned Hugging Face transformer models for sentiment classification.',
      'Orchestrated enrichment, deduplication, and scheduled re-runs via Apache Airflow.',
      'Delivered an interactive React/Next.js dashboard backed by FastAPI and PostgreSQL.',
    ],
    architecture: [
      'Collection: Playwright crawlers pulling structured & JS-rendered public sources',
      'Orchestration: Apache Airflow DAGs handling scheduling, retries & deduplication',
      'Inference: Fine-tuned Hugging Face Transformers classifying sentiment',
      'Serving: FastAPI + PostgreSQL feeding interactive Next.js analytics views',
    ],
    stack: ['Python', 'FastAPI', 'Playwright', 'Hugging Face', 'Airflow', 'PostgreSQL', 'Next.js'],
  },
  {
    id: 'pulseboard',
    number: '03',
    title: 'PulseBoard',
    subtitle: 'Real-time operational analytics & webhook alerting',
    category: 'Analytics',
    year: '2025',
    role: 'Backend & Systems Engineer',
    context: 'Selected Project',
    metric: '10k+/min',
    metricLabel: 'Events ingested',
    diagram: 'pulseboard',
    image: '/projects/pulseboard.jpg',
    imageAlt: 'PulseBoard real-time time-series analytics and threshold alerting interface',
    summary:
      'Multi-tenant analytics platform ingesting 10,000+ time-series events per minute into TimescaleDB, streaming live charts over WebSocket.',
    overview:
      'Built for operations teams that need live rolling metrics, instant threshold alerting, and strict multi-tenant separation without shared state across organizations.',
    highlights: [
      'FastAPI ingestion layer writing time-series telemetry into TimescaleDB at 10,000+ events per minute.',
      'Rolling aggregation engine evaluating metric thresholds and dispatching real-time webhook alerts.',
      'Live React + Recharts dashboard streaming continuous updates over WebSocket connections.',
      'Multi-tenant isolation from day one with separated schemas and per-organization API keys.',
    ],
    architecture: [
      'Ingestion: High-throughput FastAPI collectors with per-org API key auth',
      'Storage: TimescaleDB hypertables partitioned by tenant schema',
      'Alerting: Rolling window aggregator triggering threshold webhooks',
      'Streaming UI: WebSocket server pushing live series to React / Recharts',
    ],
    stack: ['Python', 'FastAPI', 'TimescaleDB', 'WebSocket', 'React', 'Recharts', 'Docker', 'Kubernetes'],
  },
  {
    id: 'talentlens',
    number: '04',
    title: 'TalentLens',
    subtitle: 'RAG-powered hiring intelligence & candidate ranking',
    category: 'AI & RAG',
    year: '2025',
    role: 'Full-Stack & AI Engineer',
    context: 'Selected Project',
    metric: 'Cited RAG',
    metricLabel: 'Nightly embedding refresh',
    diagram: 'talentlens',
    image: '/projects/talentlens.jpg',
    imageAlt: 'TalentLens RAG hiring intelligence workspace with layered candidate match cards',
    summary:
      'Ingests job descriptions and CVs into Pinecone so hiring managers can query pools in plain English and get cited match reports with gap analysis.',
    overview:
      'A retrieval-augmented hiring platform designed to replace manual CV keyword filtering with grounded, inspectable candidate matching and interview prep.',
    highlights: [
      'Document ingestion pipeline chunking and embedding CVs and job specs into Pinecone.',
      'Natural-language search generating cited match reports, skill gap analysis, and suggested interview questions.',
      'Nightly Apache Airflow jobs refreshing embeddings and pushing ranked shortlists automatically.',
      'Backed by FastAPI, PostgreSQL, Redis, and a Next.js workspace running in Docker.',
    ],
    architecture: [
      'Ingestion: CV & JD parsers feeding chunked embeddings into Pinecone',
      'Orchestration: Nightly Airflow sync updating vectors & shortlist rankings',
      'RAG Layer: LangChain + OpenAI API returning source-cited match reports',
      'App Stack: FastAPI + PostgreSQL + Redis serving Next.js recruiter UI',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'LangChain', 'OpenAI API', 'Pinecone', 'Airflow', 'Next.js', 'Docker'],
  },
  {
    id: 'sociallens',
    number: '05',
    title: 'SocialLens',
    subtitle: 'Distributed sentiment & emerging trend analyzer',
    category: 'OSINT & Data',
    year: '2024',
    role: 'ML & Pipeline Developer',
    context: 'Selected Project',
    metric: 'BERT + NLP',
    metricLabel: 'Topic clustering',
    diagram: 'sociallens',
    image: '/projects/sociallens.jpg',
    imageAlt: 'SocialLens sentiment and emerging topic cluster network visualization',
    summary:
      'Distributed scraping and NLP clustering pipeline pulling posts across platforms to detect sentiment shifts and trending topics early.',
    overview:
      'Built to identify what is gaining traction across fragmented social discussions before it reaches mainstream feeds, with configurable time-window comparisons.',
    highlights: [
      'Distributed collection pulling posts and comments across multiple platforms via Playwright and BeautifulSoup.',
      'BERT-based sentiment classification combined with custom NLP topic clustering.',
      'Interactive React views tracking pattern shifts and emerging clusters across custom time windows.',
    ],
    architecture: [
      'Crawlers: Distributed Playwright & BeautifulSoup workers collecting posts',
      'NLP Engine: BERT sentiment scoring + custom topic clustering layer',
      'Presentation: React dashboard plotting shift dynamics across time windows',
    ],
    stack: ['Python', 'BERT', 'Playwright', 'BeautifulSoup', 'NLP', 'React'],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: 'Jun 2026 – Jul 2026',
    role: 'Software Developer',
    company: 'Revelo',
    location: 'Remote',
    type: 'Contract',
    summary:
      'Joined a client engineering project mid-flight, got productive in week one, shipped REST endpoints, fixed a hot bottleneck, and cut integration errors.',
    highlights: [
      'Found 6 API endpoints silently passing malformed inputs downstream; tightened schemas and added structured error handling, cutting error rate by ~40%.',
      'Resolved a performance bottleneck on a frequently called endpoint and added unit test coverage across previously untested code paths.',
    ],
    stack: ['Python', 'REST APIs', 'Schema Validation', 'Unit Testing'],
  },
  {
    period: 'Jan 2026 – May 2026',
    role: 'Data Analyst',
    company: 'Turing',
    location: 'Remote',
    type: 'Contract',
    summary:
      'Evaluated AI-generated model outputs for factual accuracy, instruction following, and practical usefulness to guide ML improvement.',
    highlights: [
      'Built structured evaluation rubrics and scoring criteria to measure output quality consistently across prompt categories.',
      'Documented recurring failure modes — including drift, hallucinations, and factual inconsistencies — in actionable reports for ML teams.',
    ],
    stack: ['AI Evaluation', 'Rubric Design', 'Data Quality', 'LLM Analysis'],
  },
  {
    period: 'Jul 2023 – Present',
    role: 'Software Developer',
    company: 'INSA — Information Network Security Agency',
    location: 'Addis Ababa, Ethiopia',
    type: 'Full-Time',
    summary:
      'Designed and built tenant-isolated backend infrastructure and automated spatiotemporal anomaly pipelines pulling from national-level data sources.',
    highlights: [
      'Architected a multi-tenant FastAPI event-driven backend where each tenant receives isolated data pipelines and scoped API access (5+ active users per tenant).',
      'Replaced manual export reviews with continuous spatiotemporal signal pipelines — cutting decision-support turnaround by over 50%.',
      'Built real-time dashboards and REST APIs enforcing per-tenant isolation directly at the query layer.',
      'Implemented RBAC, immutable audit logs for every data access event, and governance controls across shared infrastructure.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Event-Driven Systems', 'RBAC', 'Audit Logs', 'Docker'],
  },
  {
    period: 'Mar 2020 – Feb 2025',
    role: 'Full-Stack & Mobile Developer',
    company: 'BLULABS',
    location: 'Addis Ababa, Ethiopia',
    type: 'Full-Time',
    summary:
      'Shipped a production Healthcare Management System from scratch across 5 live hospitals covering operations, pharmacy, and billing.',
    highlights: [
      'Built unified backend (FastAPI, PostgreSQL, Redis) and web frontend (React/Next.js) powering all 5 hospitals from one configurable codebase.',
      'Shipped a companion Flutter mobile app so doctors, pharmacists, cashiers, and admins work off the same real-time data with no sync issues.',
      'Maintained stability during clinical peak traffic via async processing, Redis hot-endpoint caching, and targeted SQL optimization.',
      'Designed JWT authentication and full RBAC protecting clinical data across all 5 deployments.',
    ],
    stack: ['FastAPI', 'PostgreSQL', 'Redis', 'React', 'Next.js', 'Flutter', 'JWT', 'RBAC'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    label: 'Languages',
    items: ['Python', 'Go', 'JavaScript', 'TypeScript', 'SQL', 'Bash / Shell'],
  },
  {
    label: 'Backend',
    items: ['FastAPI', 'Django', 'Flask', 'REST APIs', 'Microservices', 'Nginx', 'Redis', 'JWT', 'OAuth2'],
  },
  {
    label: 'Frontend & Mobile',
    items: ['React', 'Next.js', 'Flutter', 'Tailwind CSS', 'Three.js'],
  },
  {
    label: 'Databases',
    items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis Streams', 'TimescaleDB'],
  },
  {
    label: 'DevOps & Cloud',
    items: ['Docker', 'Kubernetes', 'GitHub Actions', 'GitLab CI', 'AWS S3', 'AWS Lambda', 'CI/CD'],
  },
  {
    label: 'Data & MLOps',
    items: ['Apache Airflow', 'Kafka', 'MLflow', 'DVC', 'Feast', 'Spark', 'Pandas', 'NumPy'],
  },
  {
    label: 'ML & AI',
    items: [
      'PyTorch',
      'TensorFlow',
      'Keras',
      'XGBoost',
      'LightGBM',
      'YOLOv5',
      'Hugging Face',
      'spaCy',
      'NLTK',
      'OpenCV',
      'ONNX',
      'Prophet',
      'LangChain',
      'Pinecone',
    ],
  },
  {
    label: 'Automation & Tools',
    items: ['Playwright', 'Selenium', 'BeautifulSoup', 'Git', 'GitHub', 'Linux', 'Postman', 'Jira', 'Confluence'],
  },
];

export const ARCHIVE_PROJECTS: ArchiveItem[] = [
  {
    title: 'Zeta OSINT',
    domain: 'Intelligence Platform',
    summary: 'Multi-tenant OSINT platform with retrieval-augmented chat and built-in observability.',
    stack: ['Multi-Tenant', 'RAG', 'Monitoring'],
  },
  {
    title: 'CaseTrack',
    domain: 'Security Workflow',
    summary: 'Case management locked down with MFA, role separation, and tamper-evident audit logs.',
    stack: ['FastAPI', 'PostgreSQL', 'MinIO', 'Next.js'],
  },
  {
    title: 'SELAM',
    domain: 'Financial Oversight',
    summary: 'Social media intelligence pipeline built for financial sector oversight.',
    stack: ['Python', 'NLP', 'Monitoring'],
  },
  {
    title: 'Gurshago',
    domain: 'Food Delivery',
    summary: 'Food delivery product for Addis Ababa with a brand rooted in the gursha.',
    stack: ['Flutter', 'Django', 'PostgreSQL'],
  },
];

export interface ProcessStep {
  step: string;
  title: string;
  body: string;
  markers: string[];
}

/**
 * How the work actually runs. Every claim here is drawn from the delivery
 * record above rather than invented — edit the wording to taste, but keep it
 * tied to something a reviewer can check.
 */
export const PROCESS: ProcessStep[] = [
  {
    step: '01',
    title: 'Model the domain first',
    body: 'Before any endpoint exists I settle the data model and the boundaries between domains. On the hospital platform that meant decoupling operations, pharmacy and billing at the API layer while they still shared one patient and billing core.',
    markers: ['Schema design', 'Domain boundaries', 'Contract-first APIs'],
  },
  {
    step: '02',
    title: 'Make isolation structural',
    body: 'Multi-tenant separation belongs in the query layer, not in review comments. At INSA each tenant gets isolated pipelines and scoped access enforced where the data is read, backed by RBAC and immutable audit logs on every access event.',
    markers: ['Tenant isolation', 'RBAC', 'Audit trails'],
  },
  {
    step: '03',
    title: 'Hold up under real load',
    body: 'Systems are tuned against their actual peak, not a synthetic one. Clinical peak traffic was absorbed with async processing, Redis caching on hot endpoints and targeted SQL work; PulseBoard sustains 10,000+ events a minute into TimescaleDB.',
    markers: ['Async processing', 'Caching', 'Query optimisation'],
  },
  {
    step: '04',
    title: 'Own it through deployment',
    body: 'I stay with a system past the merge — containerised, deployed, instrumented, and running in production. Five hospital deployments run from a single configurable codebase, which is only maintainable if one person is accountable end to end.',
    markers: ['Docker', 'CI/CD', 'Production ownership'],
  },
];

/** Core stack, surfaced as a continuous ribbon under the skills grid. */
export const CORE_STACK = [
  'Python', 'FastAPI', 'PostgreSQL', 'Redis', 'TypeScript', 'React', 'Next.js',
  'Flutter', 'Docker', 'Kubernetes', 'Apache Airflow', 'TimescaleDB', 'LangChain',
  'PyTorch', 'Kafka', 'Go',
] as const;

/** Practical answers to the questions a remote hire actually raises. */
export const ENGAGEMENT = [
  { label: 'Time zone', value: 'EAT / UTC+3', note: 'Overlaps European business hours in full, and US Eastern mornings' },
  { label: 'Engagement', value: 'Full-time or contract', note: 'Remote, with a track record across both' },
  { label: 'Focus', value: 'Backend & full-stack', note: 'APIs, data pipelines, distributed systems' },
  { label: 'Fastest route', value: 'Email', note: 'Goes straight to me, no gatekeeping' },
] as const;
