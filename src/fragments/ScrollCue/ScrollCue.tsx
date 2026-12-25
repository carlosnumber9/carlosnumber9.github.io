import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAnglesDown } from '@fortawesome/free-solid-svg-icons';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../i18n/LanguageProvider';

interface ScrollCueProps {
  isVisible: boolean;
  onClick: () => void;
}

export const ScrollCue: React.FC<ScrollCueProps> = ({ isVisible, onClick }) => {
  const { t } = useLanguage();
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          aria-label={t('Scroll to portfolio sections')}
          animate={{ opacity: 1 }}
          className="scroll-cue"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          onClick={onClick}
          transition={{ duration: 0.3, ease: 'easeIn' }}
          type="button"
        >
          <FontAwesomeIcon widthAuto icon={faAnglesDown} size="2xl" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
