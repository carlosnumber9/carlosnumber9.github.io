export interface PortfolioRoute {
  sectionId: string | null;
  postSlug: string | null;
}

export const readPortfolioRoute = (
  url: URL,
  sectionIds: readonly string[],
  postSlugs: readonly string[],
): PortfolioRoute => {
  const section = url.searchParams.get('section');
  const sectionId = section && sectionIds.includes(section) ? section : null;
  const post = url.searchParams.get('post');
  const postSlug =
    sectionId === 'writing' && post && postSlugs.includes(post) ? post : null;

  return { sectionId, postSlug };
};

export const createPortfolioUrl = (
  currentUrl: URL,
  { sectionId, postSlug }: PortfolioRoute,
): URL => {
  const url = new URL(currentUrl);
  url.searchParams.delete('section');
  url.searchParams.delete('post');

  if (sectionId) url.searchParams.set('section', sectionId);
  if (sectionId === 'writing' && postSlug) {
    url.searchParams.set('post', postSlug);
  }

  return url;
};
