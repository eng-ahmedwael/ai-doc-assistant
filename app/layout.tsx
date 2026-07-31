import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#0f172a',
};

export const metadata: Metadata = {
  title: {
    template: '%s | AI Document Intelligence Platform',
    default: 'AI Document Intelligence Platform - Analyze & Compare Documents with AI',
  },
  description: 'Advanced AI-powered document analysis and comparison platform. Upload PDFs, get intelligent insights, detect risks, and compare documents with cutting-edge AI technology.',
  keywords: 'document analysis, AI intelligence, PDF comparison, contract review, risk detection, document intelligence',
  authors: [{ name: 'AI Doc Assistant Team' }],
  creator: 'AI Doc Assistant',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://ai-doc-intelligence.com',
    title: 'AI Document Intelligence Platform',
    description: 'Advanced AI-powered document analysis and comparison platform',
    images: [
      {
        url: 'https://ai-doc-intelligence.com/og-image.png',
        width: 1200,
        height: 630,
        alt: 'AI Document Intelligence Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Document Intelligence Platform',
    description: 'Advanced AI-powered document analysis and comparison',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'AI Document Intelligence',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect fill='%230ea5e9' width='100' height='100'/><text x='50' y='70' font-size='60' fill='white' text-anchor='middle' font-weight='bold'>D</text></svg>" />
      </head>
      <body className="bg-background text-foreground">
        <div className="relative min-h-screen">
          {/* Background gradient */}
          <div className="fixed inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/10 to-blue-900/20" />
            <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
          </div>

          {/* Content */}
          <div className="relative z-0">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
