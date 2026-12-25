import { faFileLines } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { StyledFileButton } from './StyledFileButton';
import { useLanguage } from '../../i18n/LanguageProvider';

export const FileButton: React.FC = () => {
  const { t } = useLanguage();
  return (
    <StyledFileButton title={t('Download my CV in PDF format')}>
      <a
        download=""
        href="/CV10_CarlosPinedoSanchez_EN.pdf"
        aria-label={t('Download my CV in PDF format')}
      >
        <FontAwesomeIcon
          widthAuto
          icon={faFileLines}
          size="xl"
          className="file-icon"
        />
      </a>
    </StyledFileButton>
  );
};
