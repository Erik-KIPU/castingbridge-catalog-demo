export type ChapterId = 'bridge' | 'lab' | 'catalog';

export const CHAPTERS: {
  id: ChapterId;
  step: string;
  title: string;
  hint: string;
  to: string;
}[] = [
  { id: 'bridge', step: '01', title: 'Casting Bridge', hint: 'Home', to: '/' },
  { id: 'lab', step: '02', title: 'Casting Bridge LAB', hint: 'Laboratory', to: '/lab' },
  { id: 'catalog', step: '03', title: 'Catalog', hint: 'Members', to: '/catalog' },
];

export function chapterFromPath(pathname: string): ChapterId | null {
  if (pathname === '/' || pathname === '') return 'bridge';
  if (pathname.startsWith('/lab')) return 'lab';
  if (pathname.startsWith('/catalog')) return 'catalog';
  return null;
}

export function chapterMeta(id: ChapterId | null) {
  return CHAPTERS.find((chapter) => chapter.id === id) ?? null;
}