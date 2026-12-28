# State Matrix, Portal Interactions & UX Microcopy Rules

## 1. Mandatory State Matrix

Every interactive screen or data-backed view in `01-spec.md` must specify how it behaves across these states AND declare a zero-product-intrusion `trigger` in `ui-contract`:

| State ID | Required UX Behavior | Preferred Zero-Intrusion Trigger |
| :--- | :--- | :--- |
| **`default`** | Realistic domain data (never `Lorem ipsum` or `Item 1`). | `story` / `url` / `intercept` |
| **`loading`** | Skeleton or progress feedback preserving container dimensions (CLS `< 0.1`); disables duplicate submit. | `story` / `intercept` (delayed response) |
| **`empty`** | Explains why empty and provides one clear action to create or reset filters. | `story` / `intercept` (empty array) |
| **`error`** | Plainly states what failed and gives a concrete recovery action (Retry / Check input); never apologetic fluff. | `story` / `intercept` (HTTP 500) |
| **`stress-cjk`** | Long Traditional Chinese titles, unbroken UUID/email strings, and narrow `320px` width without horizontal overflow. | `story` / `intercept` (long zh-TW fixture) |
| **`disabled` / `auth`** | Include when permissions, form validation, or authentication govern the view. | `story` / `dom-test` / `props` |

## 2. Portal & Overlay Micro-Interactions

Dialogs, drawers, popovers, dropdowns, and tooltips frequently mount into `document.body` portals and escape static viewport checks. Whenever a screen contains overlays, add an `interactions[]` entry in `ui-contract`:
- Trigger click selector -> assert visible overlay role (`[role='dialog']`, `[role='menu']`, `[role='listbox']`) -> verify keyboard focus moves inside -> press `Escape` -> verify dismissal and focus return.

## 3. UX Microcopy Rules

- **User-perspective naming**: Use what users do ("Notifications", "通知設定"), not backend jargon ("Webhook config").
- **Active, specific verbs**: Label actions with exact outcome ("Save changes" / "儲存變更", not "Submit" / "送出").
- **Vocabulary cohesion**: Keep verb parity across trigger and feedback ("Publish" -> toast "Published"; "匯出報表" -> "已完成匯出").
- **Error & empty clarity**: Explain cause + next step in 1-2 short sentences; place form validation errors directly below the offending field.
