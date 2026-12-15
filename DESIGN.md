# Aimpact — Homepage design system

The homepage presents Digital Marketing and AI & Automation as equal service areas. The Zurich North restaurant pilot has its own section and conversion path.

## Brand tokens
- Background: `#101010`
- Surface: `#181818`
- Foreground: `#f6f4ee`
- Light section: `#f6f4ee`
- Light paper alternative: `#ece9df`
- Accent gold: `#d6b56e`
- Muted: `#a7a39a`
- Content max-width: `1120px`
- Card radius: `12px`

## Typography
Current stack: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif. Body 16px, line-height 1.65. Headings use Cormorant Garamond with Georgia as fallback. The homepage title scales from 2.625rem to 4.5rem, with a 2.25rem adjustment on screens up to 360px.

## Layout / components
- Dark sticky top navigation, gold primary action, dark outlined secondary actions.
- Broad editorial sections; use white sections to break the dark canvas.
- The founder portrait sits beside the introduction on desktop and below it on tablet and mobile.
- The two service cards share the same width from 768px and stack on smaller screens. The pilot uses the same breakpoint.
- Native HTML landing page with inline CSS and small JavaScript handlers.

## Interaction rules
- “Projekt besprechen” opens the existing project email route. The navigation and pilot section link to the existing personal Maps-check form. The technical website check remains a text link.
- Visible focus outlines; minimum 44px touch targets where practical.
- Respect `prefers-reduced-motion: reduce`; animations should be subtle and never block content.
- Mobile layout must avoid text overflow and horizontal scrolling.
- Form must announce submission state, preserve input on failure and work with keyboard access.

## Do not
- Introduce generic purple-blue gradients, decorative icon grids, ornamental glassmorphism, excessive card nesting, intrusive popups or animations.
- Replace proof with invented testimonials, case studies, business metrics or AI visibility guarantees.

## Hero, Proof und Pilot (Klassen-Präfix `hp-`)
- Eigene Tokens, auf `.hp` begrenzt: Papier `#F2EDE3`, Text `#101010`, Akzent `#B8935A`, Sekundärtext `#4A4640`.
- Schriften: Fraunces (Headlines), Instrument Sans (Text), JetBrains Mono (Labels, Zahlen).
- Akzent `#B8935A` nie als Text auf Papier (Kontrast 2.45:1). Nur als Fläche mit dunklem Text, als Linie oder auf Schwarz (6.67:1).
- Platzhalter in eckigen Klammern (`.hp-ph`) bleiben sichtbar, bis echte Werte vorliegen. Kundenstimmen bleiben `hidden`, bis drei echte, freigegebene Stimmen da sind.
