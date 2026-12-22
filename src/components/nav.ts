export type PageKey = 'home' | 'experience' | 'blog' | 'projects' | 'contact';

export const NAV_ITEMS: { key: PageKey; to: string }[] = [
  { key: 'home', to: '/' },
  { key: 'experience', to: '/experience' },
  { key: 'blog', to: '/blog' },
  { key: 'projects', to: '/projects' },
  { key: 'contact', to: '/contact' },
];
