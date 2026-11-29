import styled from 'styled-components';
import { useLanguage } from './i18n/LanguageProvider';
import { LanguageText } from './i18n/LanguageText';
import { CONTACT_CARD_SURFACE } from './fragments/PresentationCard/StyledCard';

const Trigger = styled.button`
  ${CONTACT_CARD_SURFACE}
  appearance: none;
  position: fixed;
  top: 18px;
  left: 18px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 0;
  font-family: 'Oxygen', sans-serif;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: black;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  z-index: 800;
  transition: background-color 160ms ease-in-out;

  @media (600px < width <= 980px) {
    left: calc(7.5vw + 18px);
  }

  @media (800px <= width <= 980px) {
    left: calc(3.75vw - 22px);
  }

  @media (980px < width < 1100px) {
    left: calc((100vw - 980px) / 2 + 18px);
  }

  @media (width >= 1100px) {
    left: calc((100vw - 980px) / 4 - 22px);
  }

  &:hover {
    background-color: rgb(255 255 255 / 0.72);
  }

  &:focus-visible {
    outline: 2px solid darkblue;
    outline-offset: 3px;
  }

  &:disabled {
    cursor: wait;
  }
`;

export const LanguageSwitch = ({ disabled }: { disabled: boolean }) => {
  const { locale, toggleLanguage, isLanguageTransitioning } = useLanguage();
  const label = locale === 'en' ? 'Cambiar a castellano' : 'Switch to English';

  return (
    <Trigger
      type="button"
      onClick={(event) => {
        if (
          typeof event.currentTarget.animate === 'function' &&
          !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          event.currentTarget.animate(
            [{ scale: '1' }, { scale: '0.96' }, { scale: '1' }],
            { duration: 180, easing: 'ease-in-out' },
          );
        }
        toggleLanguage();
      }}
      disabled={disabled || isLanguageTransitioning}
      aria-label={label}
      title={label}
      lang={locale === 'en' ? 'es' : 'en'}
    >
      <LanguageText>{locale === 'en' ? 'ES' : 'EN'}</LanguageText>
    </Trigger>
  );
};
