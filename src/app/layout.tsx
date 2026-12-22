import type { Metadata, Viewport } from 'next';
import { Figtree, Geist_Mono } from 'next/font/google';
import { PROFILE } from '@/data/portfolio';
import './globals.css';

const sans = Figtree({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono-face',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#050507',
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

  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
    >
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
