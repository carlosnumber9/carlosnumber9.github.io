import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons';
import {
  faAnglesDown,
  faArrowUpRightFromSquare,
  faBriefcase,
  faDiagramProject,
  faFileLines,
  faGraduationCap,
  faInbox,
  faLaptopCode,
  faMobile,
  faPenNib,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';

test('all portfolio icons render with automatic width and decorative semantics', () => {
  for (const icon of [
    faGithub,
    faLinkedin,
    faAnglesDown,
    faArrowUpRightFromSquare,
    faBriefcase,
    faDiagramProject,
    faFileLines,
    faGraduationCap,
    faInbox,
    faLaptopCode,
    faMobile,
    faPenNib,
    faPlus,
  ]) {
    const markup = renderToStaticMarkup(
      createElement(FontAwesomeIcon, { icon, widthAuto: true }),
    );
    assert.match(markup, /<svg/);
    assert.match(markup, /fa-width-auto/);
    assert.match(markup, /aria-hidden="true"/);
    assert.match(markup, /<path/);
  }
});
