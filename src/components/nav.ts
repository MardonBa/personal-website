export type PageKey = 'home' | 'blog' | 'projects' | 'contact';

export const NAV_ITEMS: { key: PageKey; to: string }[] = [
  { key: 'home', to: '/' },
  { key: 'blog', to: '/blog' },
  { key: 'projects', to: '/projects' },
  { key: 'contact', to: '/contact' },
];
