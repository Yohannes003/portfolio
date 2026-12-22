export type DiagramId =
  | 'westpharma'
  | 'enatcare'
  | 'hospital'
  | 'marketpulse'
  | 'pulseboard'
  | 'talentlens'
  | 'sociallens';

export type ProjectCategory = 'Healthcare' | 'OSINT & Data' | 'AI & RAG' | 'Analytics';

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  year: string;
  role: string;
  context: string;
  metric: string;
  metricLabel: string;
  diagram: DiagramId;
  /** Real product screenshots only. */
  image?: string;
  imageAlt?: string;
  gallery?: { src: string; alt: string; width: number; height: number }[];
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

export const PROFILE = {
  name: 'Yohannes Getu',
  fullTitle: 'Yohannes Getu — Senior Full-Stack Developer',
  firstName: 'Yohannes',
  lastName: 'Getu',
  role: 'Senior Full-Stack Developer',
  location: 'Addis Ababa, Ethiopia',
  timezone: 'EAT (UTC+3)',
  remoteStatus: 'Open to Remote and On-Site Work',
  email: 'yohannes.g3tu@gmail.com',
  phone: '+251 967 821 854',
  phoneHref: '+251967821854',
  githubUrl: 'https://github.com/yohannes003',
  githubHandle: 'github.com/yohannes003',
  linkedinUrl: 'https://www.linkedin.com/in/yohannes-getu-130720238',
  linkedinHandle: 'linkedin.com/in/yohannes-getu-130720238',
  /** Cut-out portrait in /public with a transparent background. Shown on home and About. */
  portrait: '/me.webp' as string | null,
  resumeUrl: '/Yohannes_Getu_Resume.pdf',
  siteUrl: 'https://yohannes-getu.vercel.app',
  bio: 'Yohannes Getu is a senior full-stack developer in Addis Ababa, Ethiopia, building APIs, data pipelines, and web and mobile apps for healthcare, national intelligence, and logistics. Also works in data, business and security analysis. Open to remote and on-site work.',
  education: {
    degree: 'B.Sc. in Computer Science',
    institution: "St. Mary's University",
    location: 'Addis Ababa, Ethiopia',
    period: '2022 – 2026',
  },
} as const;

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: 'westpharma',
    number: '01',
    title: 'West Pharma',
    subtitle: 'Company platform for a national pharmaceutical importer',
    category: 'Healthcare',
    year: '2026',
    role: 'Full-Stack Developer',
    context: 'West Pharma Trading PLC',
    metric: 'Live',
    metricLabel: 'westpharma.et',
    diagram: 'westpharma',
    image: '/projects/westpharma/home.jpg',
    imageAlt: 'West Pharma home page with the headline Trusted medicines, delivered to every corner of Ethiopia',
    gallery: [
      { src: '/projects/westpharma/products.jpg', alt: 'West Pharma products section with import categories and a moving product carousel', width: 2160, height: 1350 },
      { src: '/projects/westpharma/mobile.jpg', alt: 'West Pharma home page on a phone', width: 780, height: 1688 },
    ],
    summary:
      'The public site and staff entry point for an Ethiopian importer that has distributed medicines and medical supplies since 2005.',
    overview:
      'West Pharma imports medicines, medical equipment and supplies and distributes them to wholesalers across Ethiopia. The platform presents the company, its certificates, products and manufacturing partners, and gives staff a separate sign-in.',
    highlights: [
      'A responsive company site covering history, certificates, awards, products, partners and contact.',
      'Showcase sections driven by structured records, each with its own title, description, order and image, instead of fixed markup.',
      'Separate thumbnails for showcase images, so carousels do not load full-size files.',
      'A staff sign-in kept apart from the public pages.',
    ],
    architecture: [
      'Server: Laravel handles routing, sessions and content',
      'Bridge: Inertia passes page data to the front end without a separate public API',
      'Interface: React pages styled with Tailwind CSS',
      'Content: ordered showcase records with full images and WebP thumbnails',
    ],
    stack: ['Laravel', 'PHP', 'Inertia', 'React', 'Tailwind CSS'],
    liveUrl: 'https://westpharma.et',
  },
  {
    id: 'enatcare',
    number: '02',
    title: 'EnatCare',
    subtitle: 'Maternal and child nutrition app for mothers and caregivers',
    category: 'Healthcare',
    year: '2026',
    role: 'Full-Stack Developer',
    context: 'Selected Project',
    metric: 'English and Amharic',
    metricLabel: 'Languages',
    diagram: 'enatcare',
    summary:
      'A mobile and web app that gives mothers and caregivers personalised meals, growth tracking and pregnancy reminders, in English and Amharic.',
    overview:
      'EnatCare supports families through pregnancy and early childhood. Each person sets up a profile as a mother or caregiver, and the app shapes its meals, articles and reminders around that stage. The same accounts and favourites work on the phone and on the web.',
    highlights: [
      'Profiles for mothers and caregivers, with pregnancy or postpartum dating, height and weight, and breastfeeding status.',
      'A meal planner with filters, meal details and favourites that stay in sync between mobile and web through one shared API.',
      'A learning library filtered by role and age, searchable, with a switch between English and Amharic.',
      'Antenatal care dates and in-app reminders, shown in the Ethiopian or Gregorian calendar.',
      'An import pipeline that turns the content spreadsheet into database records, so meals and articles are updated without touching app code.',
    ],
    architecture: [
      'Mobile: Flutter with GoRouter, Dio for requests and Hive for local preferences and cache',
      'API: Node and Express, shared by the mobile and web apps',
      'Data: PostgreSQL through Prisma, with one like or dislike per person and meal enforced in the schema',
      'Content: Excel to CSV to PostgreSQL',
    ],
    stack: ['Flutter', 'Node.js', 'Express', 'Prisma', 'PostgreSQL'],
    liveUrl: 'https://enatcare.net',
  },
  {
    id: 'hospital-platform',
    number: '03',
    title: 'Multi-Hospital Care Platform',
    subtitle: 'Unified operations, pharmacy & billing across 5 live sites',
    category: 'Healthcare',
    year: '2020–2025',
    role: 'Full-Stack & Mobile Developer',
    context: 'BLULABS',
    metric: '5 sites',
    metricLabel: 'Live in production',
    diagram: 'hospital',
    summary:
      'Built from scratch across web and Flutter mobile. Hospital operations, pharmacy and billing share one codebase.',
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
    number: '04',
    title: 'MarketPulse',
    subtitle: 'Full-stack OSINT & transformer sentiment pipeline',
    category: 'OSINT & Data',
    year: '2025',
    role: 'Full-Stack & ML Engineer',
    context: 'Selected Project',
    metric: 'Automated',
    metricLabel: 'Airflow orchestration',
    diagram: 'marketpulse',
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
    number: '05',
    title: 'PulseBoard',
    subtitle: 'Real-time operational analytics & webhook alerting',
    category: 'Analytics',
    year: '2025',
    role: 'Backend & Systems Engineer',
    context: 'Selected Project',
    metric: '10k+/min',
    metricLabel: 'Events ingested',
    diagram: 'pulseboard',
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
    number: '06',
    title: 'TalentLens',
    subtitle: 'RAG-powered hiring intelligence & candidate ranking',
    category: 'AI & RAG',
    year: '2025',
    role: 'Full-Stack & AI Engineer',
    context: 'Selected Project',
    metric: 'Cited RAG',
    metricLabel: 'Nightly embedding refresh',
    diagram: 'talentlens',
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
    number: '07',
    title: 'SocialLens',
    subtitle: 'Distributed sentiment & emerging trend analyzer',
    category: 'OSINT & Data',
    year: '2024',
    role: 'ML & Pipeline Developer',
    context: 'Selected Project',
    metric: 'BERT + NLP',
    metricLabel: 'Topic clustering',
    diagram: 'sociallens',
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
    company: 'INSA, Information Network Security Agency',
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
    items: ['FastAPI', 'Django', 'Flask', 'Node.js', 'REST APIs', 'Microservices', 'Nginx', 'Redis', 'JWT', 'OAuth2'],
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

/** Tools to lead with; highlighted in the skills list. */
export const CORE_STACK = [
  'Python', 'FastAPI', 'PostgreSQL', 'Redis', 'TypeScript', 'React', 'Next.js',
  'Flutter', 'Docker', 'Kubernetes', 'Apache Airflow', 'TimescaleDB', 'LangChain',
  'PyTorch', 'Kafka', 'Go',
] as const;
