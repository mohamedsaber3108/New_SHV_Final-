# Localization and right to left

## How it works

- Strings: `frontend/src/i18n/en.json` and `ar.json`, nested keys, string values only.
- Provider: `frontend/src/i18n/index.tsx`. `useT()` returns `t(key, vars)`. `useI18n()` adds `lang`, `dir`, `setLang` and `tOr(key, fallback)` (for content that may not have a translation, such as API labels).
- The chosen language is stored in `localStorage["shv-lang"]`. A script in `index.html` sets `<html lang dir>` before first paint; the provider and `SEO.tsx` keep it in sync.
- Missing Arabic keys fall back to English.
- Content from the admin has `_ar` fields. `localized(lang, en, ar)` in `services/content.ts` picks the Arabic one when it is filled.

## Tests that guard it

| Test | Checks |
|---|---|
| `i18n/arabicCoverage.test.tsx` | Renders navbar, footer and the main pages in Arabic and fails on any visible English-only text, except brand names and standard terms in its allow list |
| `i18n/i18n.test.tsx` | Switching, storage, fallback |
| `components/SEO.test.tsx` | Arabic title, description and `og:locale` |

## RTL rules for code

- Use logical utilities: `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`, `border-e`, `text-start`, `text-end`. Never `ml-`, `mr-`, `left-`, `right-` for layout that should flip.
- Flip arrows and chevrons that point "forward": `className="rtl:-scale-x-100"`.
- Emails, URLs and code inputs: `dir="ltr"` on the input.
- The logo lockup "SHV Start Hub Ventures" stays LTR (`dir="ltr"`).
- The mobile menu slides from the left in Arabic and from the right in English (`Navbar.tsx`).
- Decorative art (globe, hub, diamonds) does not flip. Labels on it are HTML, so they shape correctly.
- Typography rules for Arabic (no letter-spacing, taller lines, Plex font): `docs/ui/TYPOGRAPHY.md`.

## Adding a language later

Add `xx.json`, add it to the `Lang` type and `dictionaries` in `i18n/index.tsx`, set `dir` for it, and add its font to the stacks if the script needs one.
