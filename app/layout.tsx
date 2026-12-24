import type { Metadata } from 'next';
import './globals.css';
import './site.css';
import SessionWrapper from '@/components/SessionWrapper';
import { Header, Footer } from '@/components/site/Chrome';

const title = 'Rise With Rupali | मराठी पालकांसाठी पालकत्व मार्गदर्शन';
const description = 'मुलांचा हट्ट, राग, मोबाईल आणि अभ्यास. रोजच्या अडचणी न ओरडता कशा सोडवायच्या, हे रुपाली मॅडमकडून सोप्या मराठीत शिका.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'https://risewithrupali.com'),
  title: { default: title, template: '%s | Rise With Rupali' },
  description,
  authors: [{ name: 'Rupali Dabade' }],
  openGraph: { title, description, type: 'website', locale: 'mr_IN', siteName: 'Rise With Rupali', images: ['/images/tutor/rupali-2.jpg'] },
  twitter: { card: 'summary_large_image', title, description },
};
export const viewport = { themeColor: '#74102f' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700&family=Mukta:wght@400;500;700&display=swap" />
      </head>
      <body>
        <SessionWrapper>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </SessionWrapper>
      </body>
    </html>
  );
}
