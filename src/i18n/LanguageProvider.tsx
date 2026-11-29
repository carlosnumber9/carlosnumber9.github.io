import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { LOCALE_STORAGE_KEY, resolveLocale, type Locale } from './locale';
import { messages, type MessageKey } from './messages';
import { animateLanguageTextSwap } from './textMotion';

const getSavedLocale = (): string | null => {
  try {
    return localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    return null;
  }
};

interface LanguageContextValue {
  locale: Locale;
  isLanguageTransitioning: boolean;
  toggleLanguage: () => void;
  t: (key: MessageKey) => string;
  localize: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocale] = useState(() =>
    resolveLocale(getSavedLocale(), navigator.languages),
  );
  const [isLanguageTransitioning, setIsLanguageTransitioning] = useState(false);
  const isTransitioningRef = useRef(false);
  const isMountedRef = useRef(true);
  const transitionRef = useRef<AbortController | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      transitionRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      return;
    }
  }, [locale]);

  const toggleLanguage = () => {
    if (isTransitioningRef.current) return;
    const nextLocale = locale === 'en' ? 'es' : 'en';
    const applyLocale = () => {
      flushSync(() => setLocale(nextLocale));
    };

    if (
      typeof Element.prototype.animate !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      applyLocale();
      return;
    }

    isTransitioningRef.current = true;
    setIsLanguageTransitioning(true);
    const controller = new AbortController();
    transitionRef.current = controller;
    void animateLanguageTextSwap(
      () =>
        Array.from(
          document.querySelectorAll<HTMLElement>('[data-language-text]'),
        ),
      applyLocale,
      controller.signal,
    ).finally(() => {
      transitionRef.current = null;
      isTransitioningRef.current = false;
      if (isMountedRef.current) setIsLanguageTransitioning(false);
    });
  };

  const t = (key: MessageKey) => messages[locale][key];
  const localize = (text: string) =>
    Object.hasOwn(messages[locale], text) ? t(text as MessageKey) : text;

  return (
    <LanguageContext.Provider
      value={{ locale, isLanguageTransitioning, toggleLanguage, t, localize }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage requires LanguageProvider');
  return context;
};
