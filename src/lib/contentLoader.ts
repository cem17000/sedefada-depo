export interface NavItemConfig {
  id: string;
  type: 'blog' | 'post';
  blogSlug: string;
  postId?: string;
  excludeIds?: string[];
}

export interface ContentPost {
  id: string;
  blogSlug: string;
  titles?: { tr?: string; en?: string };
  contents?: { tr?: string; en?: string };
  publishedAt: string;
  categories?: { tr?: string[]; en?: string[] } | string[];
  type: string;
  isSimulated: boolean;
  title?: string;
  content?: string;
}

export interface GalleryImage {
  url: string;
  title: string;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'sedefada_tarihi', type: 'post', blogSlug: 'sedef-adasi', postId: 'sedefada_tarihi' },
  { id: 'guncel_gelismeler', type: 'post', blogSlug: 'sedef-adasi', postId: 'guncel_gelismeler' },
  { id: 'anilar', type: 'blog', blogSlug: 'anilar' },
  { id: 'ekoloji', type: 'post', blogSlug: 'sedef-adasi', postId: 'ekoloji' },
  { id: 'videolar', type: 'blog', blogSlug: 'filmler' },
  { id: 'kis_baskadir', type: 'blog', blogSlug: 'sedefadasinda-kis-baskadir' },
  { id: 'ulasim_tarife', type: 'post', blogSlug: 'sedef-adasi', postId: 'ulasim_tarife' },
  { id: 'web', type: 'post', blogSlug: 'sedef-adasi', postId: 'web' },
  { id: 'iletisim_bilgileri', type: 'post', blogSlug: 'sedef-adasi', postId: 'iletisim_bilgileri' },
];

export async function loadPageContent(
  itemId: string,
  blogSlug: string,
): Promise<{ posts: ContentPost[]; galleries: GalleryImage[] }> {
  if (itemId === 'sedefada_tarihi') {
    const mod = await import('../data/pages/sedefada_tarihi.json');
    return {
      posts: mod.default.posts as ContentPost[],
      galleries: (mod.default.galleries ?? []) as GalleryImage[],
    };
  }

  if (itemId === 'anilar') {
    const mod = await import('../data/pages/anilar.json');
    return {
      posts: mod.default.posts as ContentPost[],
      galleries: (mod.default.galleries ?? []) as GalleryImage[],
    };
  }

  const mod = await import('../data/pages/misc.json');
  const galleriesMap = mod.default.galleries as Record<string, GalleryImage[]>;
  return {
    posts: mod.default.posts as ContentPost[],
    galleries: galleriesMap[blogSlug] ?? [],
  };
}
