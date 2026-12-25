import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Section } from '../../../declarations';
import { StyledSectionButton } from './StyledSectionButton';
import { useLanguage } from '../../../i18n/LanguageProvider';
import { LanguageText } from '../../../i18n/LanguageText';

interface SectionButtonProps {
  section: Section;
  onClick: () => void;
  selected: boolean;
}

export const SectionButton: React.FC<SectionButtonProps> = ({
  section,
  onClick,
  selected,
}) => {
  const { localize } = useLanguage();
  return (
    <StyledSectionButton
      aria-label={localize(section.name)}
      aria-pressed={selected}
      $selected={selected}
      onClick={onClick}
      title={localize(section.name)}
      type="button"
    >
      <span className="navbar-item-title">
        <LanguageText>{localize(section.name)}</LanguageText>
      </span>
      <FontAwesomeIcon
        widthAuto
        className="section-icon"
        icon={section.icon}
        size="2xl"
      />
    </StyledSectionButton>
  );
};
