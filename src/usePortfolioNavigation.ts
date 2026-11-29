import { useEffect, useState } from 'react';
import { SECTIONS } from './constants';
import { writingPosts } from './sections';
import {
  createPortfolioUrl,
  readPortfolioRoute,
  type PortfolioRoute,
} from './portfolioRoute';

const sectionIds = SECTIONS.map((section) => section.id);
const postSlugs = writingPosts.map((post) => post.slug);

const readCurrentRoute = () =>
  readPortfolioRoute(new URL(window.location.href), sectionIds, postSlugs);

interface PortfolioNavigation {
  route: PortfolioRoute;
  source: 'initial' | 'user' | 'history';
}

export const usePortfolioNavigation = () => {
  const [navigation, setNavigation] = useState<PortfolioNavigation>(() => ({
    route: readCurrentRoute(),
    source: 'initial',
  }));

  useEffect(() => {
    const onPopState = () => {
      setNavigation({ route: readCurrentRoute(), source: 'history' });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (route: PortfolioRoute) => {
    const url = createPortfolioUrl(new URL(window.location.href), route);
    if (url.href !== window.location.href) {
      window.history.pushState(null, '', url);
    }
    setNavigation({ route, source: 'user' });
  };

  const selectedSection =
    SECTIONS.find((section) => section.id === navigation.route.sectionId) ??
    SECTIONS[0];

  const onSectionSelect = (sectionId: string) => {
    if (sectionId === navigation.route.sectionId) return;
    navigate({ sectionId, postSlug: null });
  };

  const onPostSelect = (postSlug: string | null) => {
    if (
      navigation.route.sectionId === 'writing' &&
      navigation.route.postSlug === postSlug
    ) {
      return;
    }
    navigate({ sectionId: 'writing', postSlug });
  };

  return {
    navigation,
    selectedSection,
    selectedPostSlug: navigation.route.postSlug,
    onSectionSelect,
    onPostSelect,
  };
};
