# My Portfolio Website

This is my portfolio website.

For more information, check my profile bio. Thank you!

## Shareable URLs

Link to a tab with `?section=experience`, `?section=academic-background`,
`?section=skills`, `?section=projects`, or `?section=writing`.
Link to a published post with `?section=writing&post=<slug>`.

Direct links show the presentation card first, then scroll to the requested
section after 500 ms. Tab and post navigation updates the URL without reloading;
browser Back and Forward restore the corresponding view without the initial delay.

Run the routing tests with `npm run test:routing` (Node.js 22.6+).

## Languages

The portfolio supports English and Spanish. The top-left ES/EN button shows the language
you can switch to. The first visit uses the browser's primary language (Spanish
for `es`, English otherwise); manual choices persist in `localStorage`.

Translations live in `src/i18n/messages.ts`: English copy is the message key,
with a matching Spanish translation. Keep new interface copy in this dictionary.
Articles keep their original language, and the downloaded CV is unchanged.
Language changes preserve the current route and component state.

Translated text uses Pixel Point's `micro-scale-fade` effect via native Web
Animations: 288 ms exit, 20 ms pause, 432 ms enter, with scale between 0.96 and 1.
The timing follows the skill's website runtime (0.72× the portable durations).
Only translated text and the ES/EN label animate, not entire sections or articles.
The theme veil is independent; the two interactions cannot run simultaneously.
Browsers without Web Animations, or users requesting reduced motion, switch
immediately.

Effect reference: https://github.com/pixel-point/animate-text/tree/main/skills/animate-text

Run language tests with `npm run test:i18n` (Node.js 22.6+).
