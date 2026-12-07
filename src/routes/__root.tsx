import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  useLocation,
} from '@tanstack/react-router';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { websiteConfig } from '@/config/website';
import { type AppLocale, localeMeta, message } from '@/lib/locale';
import appCss from '@/styles.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, viewport-fit=cover',
      },
      { name: 'theme-color', content: websiteConfig.colors.theme },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.ico' },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'apple-touch-icon', href: '/icons/icon-192.png' },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
});

function currentLocale(pathname: string): AppLocale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'zh';
}

function RootLayout() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const locale = currentLocale(pathname);
  return (
    <div className="isolate min-h-screen">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-lg border-2 border-ink bg-yellow px-4 py-2 font-black text-ink shadow-brutal focus:translate-y-0"
      >
        {message('skip_to_content', locale)}
      </a>
      <Header locale={locale} />
      <Outlet />
      <Footer locale={locale} />
    </div>
  );
}

function NotFound() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const locale = currentLocale(pathname);
  return (
    <>
      <title>{message('not_found_meta_title', locale)}</title>
      <meta
        name="description"
        content={message('not_found_description', locale)}
      />
      <meta name="robots" content="noindex, nofollow" />
      <main
        id="main-content"
        className="mx-auto flex min-h-[68vh] max-w-3xl flex-col items-start justify-center px-6 py-20"
      >
        <span className="rounded-full border-2 border-ink bg-orange px-4 py-1 font-black text-ink">
          404
        </span>
        <h1 className="mt-6 text-5xl font-black tracking-[-0.03em]">
          {message('not_found_title', locale)}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {message('not_found_description', locale)}
        </p>
        <a
          className="mt-8 rounded-lg border-2 border-ink bg-yellow px-5 py-3 font-black text-ink shadow-brutal"
          href={locale === 'en' ? '/en' : '/'}
        >
          {message('not_found_action', locale)}
        </a>
      </main>
    </>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const locale = currentLocale(pathname);
  const themeScript = `(()=>{try{const t=localStorage.getItem(${JSON.stringify(websiteConfig.themeStorageKey)})||${JSON.stringify(websiteConfig.defaultTheme)};const d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=d?'dark':'light'}catch{}})()`;
  const gaInitScript = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-P13HDN506B');`;
  return (
    <html lang={localeMeta[locale].hreflang} suppressHydrationWarning>
      <head>
        <script>{themeScript}</script>
        <HeadContent />
        <script
          defer
          src="https://analytics.nbility.ai/script.js"
          data-website-id="e9a6cfdf-0ab1-4cc9-b0f1-d7e37bc1525f"
        />
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-P13HDN506B"
        />
        <script>{gaInitScript}</script>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
