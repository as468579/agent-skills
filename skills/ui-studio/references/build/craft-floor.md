# Craft Floor (Mandatory Pre-Edit Baseline)

Every UI edit must satisfy this baseline without announcing it or trading it away for aesthetics:

## 1. Semantics & Accessibility (P0)
- **Native Elements First**: Use `<button type="button|submit">`, `<a href>`, `<input>`, `<select>`, `<label htmlFor>` instead of clickable `<div>`/`<span>`.
- **Accessible Names**: Every icon-only button, input, dialog, and image must have an accessible name (`aria-label`, `<label>`, `alt`, or `aria-labelledby`). Purely decorative icons get `aria-hidden="true"`.
- **Keyboard & Focus**: Every interactive element must be reachable via `Tab`, operable via `Enter`/`Space`, and show an unmistakable `:focus-visible` indicator. Never strip focus rings (`outline-none` without an explicit visible `focus-visible:ring-*` replacement).
- **Heading & Landmark Structure**: One `<h1>` per page, non-skipping heading levels, proper `<main>`, `<nav>`, `<header>`, `<aside>` landmarks.
- **Touch Targets**: Interactive controls must be at least `44x44px` on touch/mobile viewports (or >= `24x24px` with >= `8px` spacing on dense desktop operate tables).
- **Contrast**: Normal text `>= 4.5:1`; large text (>=18px bold / >=24px) and UI borders/icons `>= 3:1` against actual rendered surface backgrounds.

## 2. Layout, Responsive & CSS Discipline (P1)
- **Zero Horizontal Overflow**: Verify layouts hold cleanly from `320px` up to `1440px+` without triggering horizontal page scroll (`scrollWidth <= clientWidth`).
- **App Shell Scroll Containers**: When using fixed-height dashboards (`h-dvh`/`100vh`), give scrollable panes `min-h-0 overflow-y-auto` so below-the-fold items remain reachable and sticky headers do not clip content.
- **Token Adherence**: Use semantic tokens (`bg-background`, `text-foreground`, `border-border`, `var(--...)`) rather than raw hex literals or magic spacing values.
- **Specificity Hygiene**: Avoid mixing broad element selectors with component utility overrides that silently cancel padding/margin rules.
- **Single Primary CTA**: Keep one dominant primary button per focused view; style secondary/destructive/tertiary actions clearly lower in visual weight.

## 3. Resilience & Motion (P1/P2)
- **Interactive States**: Style `default`, `hover`, `active`, `focus-visible`, `disabled`, and `aria-invalid` cleanly; never rely on hover alone to reveal essential controls.
- **Data States**: Preserve layout dimensions during `loading` (prevent CLS `>= 0.1`), provide actionable `empty` guidance, and place validation/API `error` feedback directly beside the relevant field or region.
- **Motion Restraint**: Respect `@media (prefers-reduced-motion: reduce)` (`motion-reduce:transition-none motion-reduce:animate-none`). Animate `transform`/`opacity` only (never `width`/`height`/`top`/`left`).
