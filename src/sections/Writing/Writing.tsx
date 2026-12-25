import { useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { posts } from 'virtual:writing-posts';
import type { SectionContentProps } from '../../declarations';
import { StyledWriting } from './StyledWriting';
import { useLanguage } from '../../i18n/LanguageProvider';
import { LanguageText } from '../../i18n/LanguageText';

export const writingPosts = posts;

export const Writing: React.FC<SectionContentProps> = ({
  contentScrollRef,
  selectedPostSlug,
  onPostSelect,
}) => {
  const { locale, t } = useLanguage();
  const dateFormatter = new Intl.DateTimeFormat(
    locale === 'es' ? 'es-ES' : 'en-GB',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    },
  );
  const formatDate = (date: string) =>
    dateFormatter.format(new Date(`${date}T00:00:00Z`));
  const getReadingTime = (minutes: number) => `${minutes} ${t('min read')}`;
  const articleTitleRef = useRef<HTMLHeadingElement>(null);
  const listButtonRefs = useRef(new Map<string, HTMLButtonElement>());
  const previousScrollTopRef = useRef(0);
  const lastOpenedSlugRef = useRef<string | null>(null);
  const previousSelectedSlugRef = useRef<string | null>(null);
  const selectedPost = posts.find((post) => post.slug === selectedPostSlug);

  useLayoutEffect(() => {
    const scrollContainer = contentScrollRef.current;
    const previousSelectedSlug = previousSelectedSlugRef.current;
    previousSelectedSlugRef.current = selectedPost?.slug ?? null;

    if (selectedPost) {
      lastOpenedSlugRef.current = selectedPost.slug;
      scrollContainer?.scrollTo({ top: 0, behavior: 'auto' });
      articleTitleRef.current?.focus({ preventScroll: true });
      return;
    }

    if (!previousSelectedSlug) return;

    const lastOpenedSlug = lastOpenedSlugRef.current;
    if (lastOpenedSlug) {
      listButtonRefs.current
        .get(lastOpenedSlug)
        ?.focus({ preventScroll: true });
    }

    scrollContainer?.scrollTo({
      top: previousScrollTopRef.current,
      behavior: 'auto',
    });
  }, [contentScrollRef, selectedPost]);

  const openPost = (slug: string) => {
    previousScrollTopRef.current = contentScrollRef.current?.scrollTop ?? 0;
    lastOpenedSlugRef.current = slug;
    onPostSelect(slug);
  };

  const closePost = () => {
    onPostSelect(null);
  };

  return (
    <StyledWriting aria-label={t('Writing')}>
      {selectedPost ? (
        <motion.article
          animate={{ opacity: 1 }}
          className="writing-detail"
          initial={{ opacity: 0 }}
          key={selectedPost.slug}
          transition={{ duration: 0.24, ease: 'easeInOut' }}
        >
          <button className="writing-back" onClick={closePost} type="button">
            <span aria-hidden="true">←</span>{' '}
            <LanguageText>{t('Back to Writing')}</LanguageText>
          </button>

          <header className="writing-article-header">
            <h2
              lang={selectedPost.language}
              ref={articleTitleRef}
              tabIndex={-1}
            >
              {selectedPost.title}
            </h2>
            <div className="writing-meta">
              <time dateTime={selectedPost.date}>
                <LanguageText>{formatDate(selectedPost.date)}</LanguageText>
              </time>
              <span aria-hidden="true">·</span>
              <span>{selectedPost.language.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <LanguageText>
                {getReadingTime(selectedPost.readingMinutes)}
              </LanguageText>
            </div>
          </header>

          <div
            className="writing-prose"
            dangerouslySetInnerHTML={{ __html: selectedPost.html }}
            lang={selectedPost.language}
          />

          <button
            className="writing-back writing-back-bottom"
            onClick={closePost}
            type="button"
          >
            <span aria-hidden="true">←</span>{' '}
            <LanguageText>{t('Back to Writing')}</LanguageText>
          </button>
        </motion.article>
      ) : (
        <motion.div
          animate={{ opacity: 1 }}
          className="writing-list"
          initial={{ opacity: 0 }}
          key="writing-list"
          transition={{ duration: 0.24, ease: 'easeInOut' }}
        >
          <div className="writing-entries">
            {posts.map((post) => (
              <article className="writing-entry" key={post.slug}>
                <div className="writing-meta">
                  <time dateTime={post.date}>
                    <LanguageText>{formatDate(post.date)}</LanguageText>
                  </time>
                  <span aria-hidden="true">·</span>
                  <span>{post.language.toUpperCase()}</span>
                  <span aria-hidden="true">·</span>
                  <LanguageText>
                    {getReadingTime(post.readingMinutes)}
                  </LanguageText>
                </div>
                <h3 lang={post.language}>
                  <button
                    aria-label={`${t('Read')} ${post.title}`}
                    lang={locale}
                    onClick={() => openPost(post.slug)}
                    ref={(element) => {
                      if (element)
                        listButtonRefs.current.set(post.slug, element);
                      else listButtonRefs.current.delete(post.slug);
                    }}
                    type="button"
                  >
                    <span lang={post.language}>{post.title}</span>
                  </button>
                </h3>
                <p lang={post.language}>{post.summary}</p>
              </article>
            ))}
          </div>
        </motion.div>
      )}
    </StyledWriting>
  );
};
