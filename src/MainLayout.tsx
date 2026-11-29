import { useEffect, useLayoutEffect, useRef } from 'react';
import {
  FileButton,
  Footer,
  Navbar,
  PresentationCard,
  ScrollCue,
} from './fragments';
import { MainColumn } from './MainColumn';
import { Veil } from './Veil';
import { useScrollCue } from './useScrollCue';
import { useVeilTheme } from './useVeilTheme';
import { usePortfolioNavigation } from './usePortfolioNavigation';
import { LanguageSwitch } from './LanguageSwitch';
import { useLanguage } from './i18n/LanguageProvider';
import { LanguageText } from './i18n/LanguageText';

const INITIAL_NAVIGATION_DELAY_MS = 500;

export const MainLayout = () => {
  const { t, isLanguageTransitioning } = useLanguage();
  const mainColumnRef = useRef<HTMLDivElement>(null);
  const {
    navigation,
    selectedSection,
    selectedPostSlug,
    onSectionSelect,
    onPostSelect,
  } = usePortfolioNavigation();
  const { contentStageRef, isScrollCueVisible, onScrollCueClick } =
    useScrollCue();
  const {
    theme,
    veilLayerCount,
    isDarkTheme,
    isThemeTransitioning,
    onVeilToggle,
  } = useVeilTheme(isLanguageTransitioning);
  const SelectedSection = selectedSection.component;

  useLayoutEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    mainColumnRef.current?.scrollTo({ top: 0, behavior: 'instant' });

    return () => {
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  useEffect(() => {
    if (navigation.source === 'user') return;

    if (navigation.source === 'history') {
      if (navigation.route.sectionId) {
        contentStageRef.current?.scrollIntoView({ behavior: 'smooth' });
      } else {
        mainColumnRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (!navigation.route.sectionId) return;

    const timeout = window.setTimeout(() => {
      contentStageRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, INITIAL_NAVIGATION_DELAY_MS);

    return () => window.clearTimeout(timeout);
  }, [contentStageRef, navigation]);

  return (
    <>
      <MainColumn data-veil-theme={theme} ref={mainColumnRef}>
        <section className="hero-stage" aria-label={t('Presentation')}>
          <h1 className="site-name">Carlos Pinedo Sánchez</h1>
          <h3 className="site-subtitle">
            <LanguageText>{t('Frontend developer')}</LanguageText>
          </h3>
          <PresentationCard />
          <ScrollCue
            isVisible={isScrollCueVisible}
            onClick={onScrollCueClick}
          />
        </section>

        <section
          className="content-stage"
          aria-label={t('Portfolio sections')}
          ref={contentStageRef}
        >
          <Navbar
            onSectionSelect={(section) => onSectionSelect(section.id)}
            selectedSection={selectedSection}
          />
          <main className="section-stage">
            <SelectedSection
              contentScrollRef={contentStageRef}
              selectedPostSlug={selectedPostSlug}
              onPostSelect={onPostSelect}
            />
          </main>
          <Footer />
        </section>
      </MainColumn>
      <Veil
        layerCount={veilLayerCount}
        isDarkTheme={isDarkTheme}
        isTransitioning={isThemeTransitioning || isLanguageTransitioning}
        onToggle={onVeilToggle}
      />
      <LanguageSwitch disabled={isThemeTransitioning} />
      <FileButton />
    </>
  );
};
