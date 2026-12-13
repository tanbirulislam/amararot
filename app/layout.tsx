import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Toaster } from 'sonner';
import PrintHost from '@/src/components/common/PrintHost';
import { SITE_DESCRIPTION, SITE_NAME, SITE_NAME_EN, SITE_URL, THEME_COLOR } from '@/src/lib/site';
import './globals.css';

const DEFAULT_TITLE = `${SITE_NAME} - পান আড়ত হিসাব | ${SITE_NAME_EN}`;

// The favicon and the share image come from the metadata files in app/.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: DEFAULT_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ['আমার আড়ত', 'Amar Arot', 'পান আড়ত', 'টোকা হিসাব', 'চালান', 'কটিয়ান', 'দাগ সমিতি', 'আড়ত হিসাব', 'paan arot accounting'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    locale: 'bn_BD',
  },
  twitter: { card: 'summary_large_image', title: DEFAULT_TITLE, description: SITE_DESCRIPTION },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  colorScheme: 'light',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" translate="no" suppressHydrationWarning className="[&:root]:scheme-light! [&&]:bg-[#ffffff]! [&&]:text-[#1e293b]! [&&]:scheme-light! print:p-0! print:m-0! print:bg-[#ffffff]! print:text-[#000000]! print:min-h-0! print:h-auto! print:[font-family:Hind_Siliguri,-apple-system,BlinkMacSystemFont,sans-serif]! print:[-webkit-print-color-adjust:exact]! print:[print-color-adjust:exact]! min-h-screen">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
          crossOrigin="anonymous"
        />
      </head>
      <body className="py-5 px-4 [font-family:Hind_Siliguri,-apple-system,BlinkMacSystemFont,Segoe_UI,Roboto,Noto_Sans_Bengali,sans-serif] leading-normal min-h-screen [&&]:bg-[#ffffff]! [&&]:text-[#1e293b]! [&&]:scheme-light! print:p-0! print:m-0! print:bg-[#ffffff]! print:text-[#000000]! print:min-h-0! print:h-auto! print:[font-family:Hind_Siliguri,-apple-system,BlinkMacSystemFont,sans-serif]! print:[-webkit-print-color-adjust:exact]! print:[print-color-adjust:exact]! print:[&.is-printing-pos-memo.paper-58mm]:w-[58mm]! print:[&.is-printing-pos-memo.paper-58mm]:max-w-[58mm]! print:[&.is-printing-pos-memo.paper-80mm]:w-[80mm]! print:[&.is-printing-pos-memo.paper-80mm]:max-w-[80mm]!">
        <Script id="queue-switch-view" strategy="beforeInteractive">
          {`if (typeof window.switchView !== 'function') {
  window.__queuedSwitchView = null;
  window.switchView = function (viewName, optKachiId) {
    window.__queuedSwitchView = { viewName: viewName, optKachiId: optKachiId };
  };
}`}
        </Script>
        {children}
        <PrintHost />
        <Toaster position="top-right" richColors closeButton duration={3500} />
      </body>
    </html>
  );
}
