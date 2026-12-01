export const websiteConfig = {
  name: 'Oiov',
  description: 'Oiov 的个人博客，记录前端开发、开源项目与折腾日常。',
  url: 'https://www.oiov.dev' as string | null,
  repository: 'https://github.com/oiov/blog-mkfast',
  defaultTheme: 'system' as const,
  themeStorageKey: 'oiov-blog-theme',
  colors: {
    background: '#fff8e8',
    theme: '#ffd84a',
  },
  manifest: {
    id: '/',
    startUrl: '/',
    scope: '/',
  },
  navigation: [
    { id: 'blog', href: '/blog', labelKey: 'nav_blog' },
    { id: 'projects', href: '/projects', labelKey: 'nav_projects' },
    { id: 'guestbook', href: '/guestbook', labelKey: 'nav_guestbook' },
  ] as const,
};
