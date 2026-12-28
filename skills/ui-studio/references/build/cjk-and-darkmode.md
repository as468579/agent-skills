# CJK (Traditional Chinese) Typography & Dark Mode Hygiene

## 1. Traditional Chinese (zh-TW) Hard Rules

1. **No Wide Letter-Spacing on CJK**: Never apply `tracking-widest`, `tracking-wider`, or `letter-spacing > 0.05em` to zh-TW text—ideographs visually disintegrate.
2. **No Synthetic Italics**: Never apply `italic` / `font-style: italic` to CJK copy (browsers skew glyphs unevenly). Use weight contrast (`font-medium` / `font-semibold`) or color hierarchy instead.
3. **Readable Font Size & Line Height**:
   - Minimum readable CJK body/caption size: `>= 12px` (`text-xs` only for compact metadata; body `>= 14px–16px`).
   - Line height for CJK paragraphs and descriptions: `1.6` to `1.75` (`leading-relaxed` or `leading-7`). Tight Latin line-heights (`1.2–1.35`) cause CJK rows to collide.
4. **Mixed CJK + Unbroken String Overflow Protection**:
   - Every Flex or Grid child holding text, emails, URLs, file paths, or UUIDs MUST set `min-w-0` along with `break-words` or `truncate` (plus tooltip/full view where truncation hides essential info).
   - Keep buttons and badges from wrapping mid-word awkwardly (`whitespace-nowrap shrink-0` on compact action buttons, while allowing container wrap on mobile `320px`).
5. **Numeric Alignment**: Apply `tabular-nums` (`font-variant-numeric: tabular-nums`) on KPI figures, timestamps, currencies, and table number columns.
6. **Font Stack**: Include clean zh-TW system fallbacks (`"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`) when configuring base typography.

## 2. Dark Mode & Theme Safety

1. **Never Hardcode Light Surfaces**: Ban `bg-white`, `bg-gray-50`, `text-black`, `text-gray-900`, or raw `#ffffff`/`#000000` in components whenever the repo supports dark mode or CSS variable theming. Always use semantic surface/foreground/border tokens.
2. **Elevation in Dark Mode**: Drop shadows nearly disappear on dark backgrounds—pair elevated surfaces (cards, popovers, dialogs) with subtle semantic borders (`border-border`) and slight surface lightness steps.
3. **Contrast Parity**: Verify muted text, placeholders, badges, and focus rings keep `>= 4.5:1` / `>= 3:1` contrast in BOTH light and dark themes.
4. **Form Controls & Scrollbars**: Set `color-scheme: light dark` (or theme-scoped `color-scheme`) so native inputs, date pickers, and scrollbars match the active theme.
