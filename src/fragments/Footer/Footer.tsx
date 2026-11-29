import { useLanguage } from '../../i18n/LanguageProvider';
import { LanguageText } from '../../i18n/LanguageText';

export const Footer: React.FC = () => {
  const { t } = useLanguage();
  return (
    <footer
      style={{
        width: '100%',
        height: '120px',
        marginTop: 'auto',
        position: 'relative',
      }}
    >
      <span
        style={{
          position: 'absolute',
          bottom: '10px',
          color: 'lightgray',
          fontSize: 'min(2.5vw, 16px)',
          left: '50%',
          transform: 'translateX(-50%)',
          whiteSpace: 'nowrap',
          maxWidth: '90%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        © 2026 Carlos Pinedo Sánchez.{' '}
        <LanguageText>{t('All rights reserved.')}</LanguageText>
      </span>
    </footer>
  );
};
