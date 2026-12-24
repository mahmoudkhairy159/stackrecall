import type { Metadata } from 'next';
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from 'next/font/google';
import { Provider } from '@/components/provider';
import { appDescription, appName, siteOrigin } from '@/lib/shared';
import './global.css';

const sans = Atkinson_Hyperlegible_Next({ subsets: ['latin'], variable: '--font-atkinson' });
const mono = Atkinson_Hyperlegible_Mono({ subsets: ['latin'], variable: '--font-atkinson-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: `${appName}: software topics worth restudying`, template: `%s | ${appName}` },
  description: appDescription,
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
