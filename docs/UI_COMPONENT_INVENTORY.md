# UI Component Inventory

## Visual identity to preserve
The current product uses a light paper background, cobalt/indigo brand, yellow accents, navy outlines, Bricolage Grotesque headings, Instrument Sans body text, rounded cards, restrained motion, and a fixed white desktop sidebar. CSS is custom and includes responsive breakpoints at 1120, 850, and 620px plus reduced-motion handling. `preview-landing.png` is a supplied visual reference. Do not replace this with a generic dashboard theme.

## Shared components
- `components/Shell.jsx`: fixed sidebar navigation, campus identity, invite note, user identity/logout, mobile top bar.
- `components/ui.jsx`: Logo, Button, PageHead, Empty and related shared primitives.
- `auth.jsx`: context provider, loading/restore/login/register/logout operations.
- `api.js`: shared credentialed fetch boundary, JSON parsing, common error message.
- `style.css`: design tokens, public landing/auth, shell, dashboard, peer cards, sessions/modal, profile editor and responsive rules.

## Pages and primary UI
| Route | Component | UI and actions |
|---|---|---|
| `/` | `pages/Public.jsx` Landing | Hero, navigation, how-it-works, CTA/footer |
| `/login`, `/register` | `Public.jsx` AuthPage | Split visual/auth form, validation feedback, demo affordance |
| `/dashboard` | `Dashboard.jsx` | Stats, upcoming session panel, peer suggestions, open activity |
| `/discover` | `Discover.jsx` | Debounced search, subject/semester filters, peer cards, send request |
| `/sessions` | `Sessions.jsx` | status tabs, search, cards, create modal, join/cancel |
| `/profile` | `Profile.jsx` | profile display and multi-section editor |
| `/settings` | `Profile.jsx` edit mode | Current implementation aliases the profile editor |
| `/teacher` | `Teacher.jsx` | application form, fixed-topic quiz flow, attempt history |
| `/teachers` | `Teachers.jsx` | topic filter, teacher cards, status/rating context, session link |

## Interaction inventory
All forms and actions above call the shared API layer; status and error notices appear in pages. Preserve keyboard focus-visible styling, modal backdrop dismissal, responsive mobile shell behavior, card hierarchy, and loading skeletons. The teacher admin endpoints have no corresponding UI. Settings has no independent controls.

## Audit limitations
The provided PNG is a landing preview rather than a complete screenshot set for every route. CSS and page JSX were inspected directly; no redesign work was made during the audit. Several original sources contain compressed one-line JSX and malformed/legacy-encoded apostrophe artifacts; expand readability only when editing and avoid gratuitous formatting churn.

## Modernization addition

`pages/Connections.jsx` adds an inbox/network view under `/connections`, styled with existing panels, buttons, avatars, and status pills. The desktop sidebar links to it.
