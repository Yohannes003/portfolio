import type { Metadata, Viewport } from 'next';
import { Fraunces, IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { PROFILE } from '@/data/portfolio';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  // 800 is the weight the particle wordmark rasterises at.
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#090B0E' },
    { media: '(prefers-color-scheme: light)', color: '#F8FAFC' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.siteUrl),
  title: {
    default: PROFILE.fullTitle,
    template: `%s | ${PROFILE.name}`,
  },
  description: PROFILE.bio,
  authors: [{ name: PROFILE.name, url: PROFILE.githubUrl }],
  openGraph: {
    type: 'website',
    title: PROFILE.fullTitle,
    description: PROFILE.bio,
    siteName: PROFILE.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: PROFILE.fullTitle,
    description: PROFILE.bio,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PROFILE.name,
    jobTitle: PROFILE.role,
    email: `mailto:${PROFILE.email}`,
    url: PROFILE.siteUrl,
    sameAs: [PROFILE.githubUrl, PROFILE.linkedinUrl],
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: PROFILE.education.institution,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Addis Ababa',
      addressCountry: 'ET',
    },
  };

  // Prevent theme flash before hydration
  const themeInitScript = `try{var t=localStorage.getItem('yohannes-theme');document.documentElement.dataset.theme=(t==='light'||t==='dark')?t:'dark';}catch(e){document.documentElement.dataset.theme='dark';}`;

  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${fraunces.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
