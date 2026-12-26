import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Job } from '../../declarations';
import { StyledJobInfo } from './StyledJobInfo';
import { Timeline } from './TimeLine';
import { jobs } from './jobs';
import { StyledBadge } from './StyledBadge';
import { StyledJob } from './StyledJob';
import { useMediaQuery } from 'react-responsive';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import classNames from 'classnames';
import { useLanguage } from '../../i18n/LanguageProvider';
import { LanguageText } from '../../i18n/LanguageText';
import { focusExperienceDetails } from './focusExperienceDetails';

const getFeatureURL = (text: string) =>
  `https://www.google.com/search?q=${text}`;

export const Experience = () => {
  const { localize, t } = useLanguage();
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const hasHover = useMediaQuery({ query: '(hover: hover)' });
  const pendingDetailsFocus = useRef(false);
  const focusSelectedJobDetails = useCallback(
    (details: HTMLDivElement | null) => {
      focusExperienceDetails(details, pendingDetailsFocus);
    },
    [],
  );

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeIn', delay: 0.3 }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          minWidth: '80%',
          alignItems: 'center',
        }}
      >
        {jobs.map((job: Job) => (
          <StyledJob key={job.id}>
            {!hasHover && selectedJob !== job.id && (
              <button
                type="button"
                aria-label={`${t('Show details for')} ${job.company}`}
                onClick={() => {
                  pendingDetailsFocus.current = true;
                  setSelectedJob(job.id);
                }}
                style={{
                  width: '50%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                className="plus"
              >
                <FontAwesomeIcon
                  widthAuto
                  icon={faPlus}
                  size="6x"
                  className="plus-icon"
                />
              </button>
            )}
            {(hasHover || selectedJob === job.id) && (
              <motion.div
                ref={!hasHover ? focusSelectedJobDetails : undefined}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeIn', delay: 0.3 }}
                style={{
                  width: '50%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                }}
                className={classNames({
                  features: true,
                  selected: hasHover || selectedJob === job.id,
                })}
              >
                {job.features.map((feature: string) => (
                  <StyledBadge key={`feature_${feature}`} className="feature">
                    <a href={getFeatureURL(feature)} target="_blank">
                      <LanguageText>{localize(feature)}</LanguageText>
                    </a>
                  </StyledBadge>
                ))}
              </motion.div>
            )}
            <StyledJobInfo href={job.url} target="_blank" className="info">
              <hr />
              <span>
                <LanguageText>{localize(job.dates)}</LanguageText>
              </span>
              <h3>{job.company}</h3>
              <h4>
                <LanguageText>{localize(job.title)}</LanguageText>
              </h4>
              <hr />
            </StyledJobInfo>
          </StyledJob>
        ))}
        <Timeline />
      </motion.div>
    </AnimatePresence>
  );
};
