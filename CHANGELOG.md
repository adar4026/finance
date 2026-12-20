# Changelog

All notable changes to **LexMoney** (formerly A-Lex Finance) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

## [2.6.5] — 2026-12-20

### Changed

- **Home uses the same blue scene as Analytics, Records and Accounts** (`TASK_068`). The
  solid Home background is gone; the animated blue scene shows behind Home as on the other
  screens. The finance card, transaction cards, search, analytics button and period switcher
  stay white (cards keep their thin border and soft shadow). The header is transparent over
  the scene and frosted when scrolling; the sticky «Записи» header turns frosted once it
  sticks, so the «+» button never sits over transactions. The top system area on Home is
  now the same blue as on the other screens.

## [2.6.4] — 2026-12-20

### Changed

- **Home cards stand out from the background** (`TASK_068`). The Home background is now a
  light blue `#EAF1FB` instead of near-white `#F7F9FC`, while the cards stay white. The
  finance card and the transaction cards get a thin `1px #E8ECF3` border and a very soft
  shadow (`0 4px 18px rgba(25,40,70,0.045)`); the light-grey Income and Expenses tiles,
  corner radii and sizes are unchanged. The header while scrolling and the top system area
  follow the new background. In the dark theme the cards get a barely visible border; the
  background and shadow are unchanged.

## [2.6.3] — 2026-12-20

### Changed

- **Home card starts with the income and expense tiles** (`TASK_067C`). Following the
  user's reference screenshot, the «Финансовый результат» heading with the period label, the
  large result figure and the «Доходы − Расходы» caption are removed from the top of the
  Home card. The card now opens with the Income and Expenses tiles, followed by the
  «Распределение доходов» block; the period's result stays visible there as Overspend or
  Remaining. Nothing else on Home changes.

## [2.6.2] — 2026-12-20

### Changed

- **Income distribution: three figures in one row** (`TASK_067B`). Under the bar the
  two-column legend is replaced by three equal columns — Income (green `#19B86B`),
  Expenses (red `#EF5054`) and Overspend (dark red `#AD292D`), or Remaining (green) when
  income exceeds expenses. Each column has a coloured dot, a label and the amount in a
  larger font; the row never wraps, and long amounts shrink to fit their column. The share
  of expenses in income (e.g. «155,6% от доходов») moved to the right of the block title.
  With overspending the bar shows income coverage (income / expenses, e.g. 64.3%) in red
  and the overspend (35.7%) in dark red. With no income the whole bar is overspend and no
  percentage is shown; with no transactions the three columns show muted zeros.

### Fixed

- Card amounts that overflowed their space by exactly one pixel were cut with an ellipsis
  instead of being shrunk.

## [2.6.1] — 2026-12-20

### Fixed

- **Income distribution shows overspending** (`TASK_067A`). When expenses exceed income the
  bar no longer turns solid red: the first segment is the full income (100%), the excess is a
  separate segment in a deeper red, and the legend shows the actual share of expenses in
  income with one decimal (e.g. «155,6%») and the overspent amount. A period with no income
  shows the expenses without any percentage; a period with no income and no expenses shows a
  single line instead of the legend. Shares under 0.5% read «<1%» instead of «0%».
- **Add button no longer covers transactions.** The round blue «+» moved from floating over
  the list to the right of the «Записи» heading; the heading sticks under the top bar while
  scrolling, so the button is always reachable and never sits on top of a row.
- **Large amounts stay readable.** The result, income and expense figures shrink to fit their
  space instead of being cut off with an ellipsis; legend values wrap.

### Changed

- The net income card is slightly more compact vertically; the large result and the
  separate income and expense tiles are unchanged.

## [2.6.0] — 2026-12-20

### Changed

- **Home screen redesign — Modern Minimalism** (`TASK_067`). The home screen drops the blue
  animated scene and uses a calm light background (`#F7F9FC`), white cards with very soft
  shadows and a single blue accent (`#3478F6`); green and red are used for money only.
  - **Net income card** (`#finCard`): the period result (income − expense) is the largest
    number on the screen, green when positive and red when negative, with income and expense
    tiles below it.
  - **Income distribution**: a bar under the totals shows how much of the period's income was
    spent (red) and how much is left (green), with the percentage and amount for each. With no
    income no percentage is shown; when expenses exceed income the second value reads
    «Перерасход» with the overspent amount. Computed by the new pure
    `AF.Services.FinanceCard.distribution()` from the same `totals()` — no new aggregation.
    It replaces the plain income/expense ratio bar from `TASK_053`.
  - **Period selector**: the active mode (День / Неделя / Месяц / Год / Период) is a solid
    blue pill with white text.
  - **Transactions**: day groups show «Сегодня» / «Вчера» / weekday labels and small green and
    red chips with the day's income and expense (in the base currency). Each row shows the
    payee (or category) as its title, then time · category · account, and the note on its own
    line; all text wraps. The «Записи» screen uses the same rows.
  - **Add button**: a round blue «+» button floating above the tab bar on the home screen
    (same action as before); the list reserves space so the last entry is never covered.
  - **Tab bar** (all screens): a white full-width bar with a thin top border and blue active
    tab instead of the floating glass capsule; it respects the iPhone safe area. Shrinking on
    scroll is turned off.
  - The system status area above the home screen now matches its background.

Other screens (Analytics, Accounts, Budgets, «Записи», drawer, transaction page) keep their
current look. Data, storage format and existing calculations are unchanged.

## [2.5.2] — 2026-10-18

### Fixed

- **White strip above the home screen header, second attempt** (`TASK_066`). Testing
  v2.5.1 on a physical iPhone showed that `theme-color` does not colour the system area in
  the installed (standalone) PWA. Switching the app theme did recolour the strip, which
  proves its colour comes from the **document background**: iOS fills everything outside
  the web view's viewport — here the status bar area above it — with the root element's
  background, which was `--bg` (`#ffffff`). The root `html` element now uses the existing
  `--status-bar` token (`#9dc1f3` light, `#1e325b` dark) whenever the blue scene is
  actually under the strip: an immersive main screen is active, no overlay is open and the
  header has not switched to its frosted scrolled state. In every other state (Profile,
  the transaction page, the drawer, scrolled header, the «More» screen) it stays `--bg`, as
  before. Pure CSS (`:has()`, already required by the immersive screens); no JavaScript.

`body` keeps its opaque `--bg` background and still covers the whole viewport, so nothing
inside the web view changes. Viewport geometry, `apple-mobile-web-app-status-bar-style`
(`default`), `theme-color`, `manifest.json`, the header, the scroll area, the bottom
navigation, the home gradient and the dark-theme waves are unchanged. The fix still has to
be confirmed on a physical iPhone.

## [2.5.1] — 2026-10-17

### Fixed

- **White strip above the home screen header** (`TASK_065`). The strip was never part of
  the page — the home background already covers the whole viewport. It is the iOS system
  status bar area, whose colour comes from the `theme-color` meta tag, and that tag was
  near-white (`#f4f6fb`) while the background below it is blue. The app now derives the
  system-area colour from a new palette token, `--status-bar` (`#9dc1f3` light,
  `#1e325b` dark), whose values were measured from the actual top row of the hero scene
  across 40 animation samples. Luminance contrast across the seam drops from 1.71:1 to
  1.00:1 in light theme and from 1.50:1 to 1.00:1 in dark.
- The two `theme-color` tags that switched on the **device** colour scheme were replaced by
  a single tag that `applyTheme()` keeps in sync with the **app's own** theme, so picking a
  light theme on a dark device no longer leaves a near-black system area. This closes a
  mismatch recorded in `TASK_011`. `manifest.theme_color` was aligned to the same value.

Viewport geometry, `apple-mobile-web-app-status-bar-style` (`default`), the header, paddings,
the bottom navigation and the dark-theme scene are unchanged; `black-translucent` was not
reintroduced. _The actual status bar rendering in an installed iOS PWA is not confirmed —
there is no device or Simulator available; verified programmatically and in Dev Preview only._

## [2.5.0] — 2026-10-17

### Changed

- **Hero waves reworked into the LexMoney blue palette** (`TASK_064`). The
  shimmering fabric behind the five immersive screens (Главная, Аналитика,
  Записи, Счета, Бюджеты) keeps its single WebGL layer and its animation
  mechanics, but the colours move from the inherited violet/lavender to the
  brand blues: a deep saturated blue for the shadowed side of a fold, a clean
  bright blue for the primary fold, a soft light blue for the second and a
  delicate turquoise for the third, most transparent fold. Folds are larger
  and drift more slowly, the band ramps are longer so colour areas no longer
  read as outlines, and the specular is wider, weaker and carries a turquoise
  undertone. On the 375 px hero area, over 60 time samples, blown-out pixels
  dropped from 3.16 % to 0 % in light theme.
- **Dark theme** of the same layer uses a deeper, dimmer blue set. The waves
  are much less visible than in light theme; the palette was accepted as is.
- Layout, screens, search, period switcher, balance and handlers, light and
  dark themes, the CSS blob fallback and `prefers-reduced-motion` behaviour
  are unchanged.

## [2.4.1] — 2026-10-17

### Changed

- **Bottom navigation follows the scroll gesture** (`TASK_063`). The capsule
  no longer switches between two states with a 240ms transition: its width,
  height, labels and icons are now driven continuously by a scroll progress
  value, so a short gesture gives a partial collapse, reversing direction
  reverses the collapse on the same frame and tiny scroll jitter no longer
  toggles anything. Coarse wheel / PageDown jumps and the expand on tab
  switch are eased over ~8 frames; reduced motion applies the end state at
  once. Tabs, routes, drag gesture, glass and safe-area insets unchanged.

## [2.4.0] — 2026-10-17

### Added

- **Adaptive bottom navigation** (`TASK_063`). Scrolling down turns the
  floating capsule into a compact one — narrower (266px) and lower (54px),
  icons only; scrolling up brings the full capsule with labels back. All five
  tabs, the drag gesture and routes are unchanged; the first scroll after
  loading or switching tabs is handled correctly; reduced motion respected.

### Changed

- **`+` button moved next to the «Записи» heading** (`TASK_063`). The add
  button now sits on the Home screen to the right of the «Записи» heading as a
  translucent blue glass circle (Revolut-style), instead of floating above the
  navigation; it opens the same new-operation form.

### Fixed

- Pressing `+` again while the form is already open no longer adds an extra
  browser-history entry (one Back now always closes the form).

## [2.3.1] — 2026-10-17

### Fixed

- **Bottom navigation sits lower** (`TASK_062A`). The floating capsule and
  the `+` button now dip into the iPhone safe area like the iOS 26 tab bar:
  20px from the bottom edge instead of 34px (6px on devices without a safe
  area).

## [2.3.0] — 2026-10-17

### Changed

- **Bottom navigation — iOS Liquid Glass material** (`TASK_062`). The
  floating capsule now uses a frosted glass fill with a visible background
  blur, a thin dark outline and a soft shadow; the active tab sits on a
  neutral inner capsule (blue accent kept for the icon and label); icons
  24px, labels 12px (11px on narrow screens). Light and dark themes. Tabs,
  routes, drag gesture and the `+` button are unchanged.

## [2.2.0] — 2026-10-17

**LexMoney 2.2.0** (`TASK_061`), published on
https://adar4026.github.io/finance/. Headline: a redesigned **Recurring
payments** screen with a monthly-obligations card, pause/resume and
correct recurring dates.

### Changed

- **Recurring payments screen redesign** (`TASK_061`). Native iOS-style
  header: a light back arrow + title on the left, a round `+` on the right
  (the `×` is gone); back follows browser history (system back/swipe
  closes the screen, an open payment form is never lost) and supports an
  edge swipe. New "Ежемесячные расходы" card with the monthly and yearly
  equivalent of active recurring expenses (exact integer-cent math:
  daily ×365, weekly ×52, monthly ×12, yearly ×1; monthly = yearly / 12;
  foreign-currency accounts converted to the base currency). Clean
  "Предстоящие списания" list sorted by the next charge date (or by
  amount), separate groups for recurring income and paused payments,
  a proper empty state and a dashed "Добавить платёж" button.
- **Pause / resume a recurring payment** using the existing `isActive`
  flag: paused payments stay stored and visible but are excluded from the
  total, forecast, calendar and auto-posting; resuming never back-posts
  skipped occurrences. Deleting a reminder now asks for confirmation.

### Fixed

- Recurring dates are now local calendar days and are computed from the
  original date: payments on the 29th–31st no longer drift to the 1st–3rd
  of the next month, Feb 29 yearly payments fall on Feb 28 in common years,
  and dates are no longer shifted by a day west of UTC. Applies to the
  Calendar, balance forecast and auto-posting too.
- **Auto-posting duplicates on upgrade.** `lastPosted` written by the old
  code (one day early in summer for payments created in winter, drifted
  dates for the 29th–31st) is converted once to the new format
  (`lastPostedV: 2`) by occurrence index, so daily, weekly, monthly and
  yearly auto-posting continues with the next occurrence — no duplicate of
  the last posted one and no gaps; a date edited after posting never
  creates a second transaction in the same month/year.
- **PWA update consistency.** Local scripts are loaded as `js/…?v=N`
  (`N` = Service Worker cache number), the new cache is filled bypassing
  the browser HTTP cache (`cache: 'reload'`), page navigations are
  revalidated and only successful responses are cached — a fresh
  `index.html` can no longer run with stale JavaScript (GitHub Pages
  `max-age=600`) or vice versa, online or offline. Service Worker cache
  `finance-v193`.

## [2.1.2] — 2026-09-30

**LexMoney 2.1.2.** Everything listed below (`TASK_052` … `TASK_060`) is
published on https://adar4026.github.io/finance/. Headline feature:
**expense breakdown by place** — a category in Analytics now opens its own
donut chart of the places/stores inside it (Mercadona, Lidl, cafés…), with
a tap-through to the exact transactions at any one place, plus place chips
and autocomplete in the expense form.

### Added

- **Expense breakdown by place: category → place → transactions**
  (`TASK_060`). Tapping an expense category in Analytics opens a category
  detail screen with its own donut chart of places/stores (Mercadona, Lidl,
  cafés…), the category total and transaction count in the centre, a
  previous-period comparison without `∞%`, and an exact list sorted by
  amount (colour marker = chart segment, share %, transaction count;
  "Без подкатегории" for transactions without a place; >8 places — 7
  largest + neutral "Остальные" segment, the list keeps every place).
  Tapping a place opens the existing category transactions screen filtered
  to that place for the same period, with a "Расходы › Продукты ›
  Mercadona" breadcrumb; Back returns to the detail and then to Analytics
  with the period kept. The period is the shared Analytics period (arrows
  = `shiftPeriod()`). The place is the existing optional `payee` field
  (already in backup/JSON/CSV/XLSX export and CSV import as «Контрагент»)
  — no new field, no migration; the legacy subcategory name is used as a
  fallback so old subcategories stay visible. The transaction form shows
  «Место / магазин — необязательно» right after the category with chips of
  places previously used in *that* category (plus free text and a clear
  button); payee autocomplete is scoped to the same type and category. New
  pure service `js/services/place_breakdown_service.js`. `sw.js` cache
  bumped `finance-v191` → `finance-v192`.
- **Home hero: single liquid-silk WebGL surface per the final LexCar
  implementation** (`TASK_058`). The fragment shader is byte-identical to
  LexCar's final `HeroCanvas.js` (`fold`/`layer`: one continuous
  height-field surface with soft folds, pseudo-normal lighting, specular
  edge and deep-tone shadow, bottom fade) — the "separate silk waves" look
  of `TASK_055` is removed. Lifecycle (DPR ≤ 1.5, ~30 fps, low-power,
  pause when hidden/off-screen, context restore, reduced motion, CSS
  fallback) is unchanged; only the Finance violet/lavender palette tokens
  `--hero-gl-*` differ (softer specular). `sw.js` cache bumped
  `finance-v189` → `finance-v190`.
- **Bottom navigation: compact 64px capsule per the final LexCar system**
  (`TASK_057`). Capsule height 76 → 64px with fully rounded ends
  (`border-radius:32px`), 48px pill (`999px`); near-clear glass material
  (light fill .03 / blur 2px with a visible thin outline, dark
  `rgba(30,30,36,.42)` / blur 16px); stronger translucent blue active pill
  with a light outline, inset highlight and soft glow; tab labels 11px/600
  (active 700, icon stroke 2.4), icons 22px; all five tabs fit at 320px.
  The «＋» button shares the capsule material. Drag/glint mechanics
  unchanged. `sw.js` cache bumped `finance-v188` → `finance-v189`.
- **Bottom navigation: floating glass capsule, draggable glass pill,
  "Записи" tab and a separate "＋" button** (`TASK_056`). The bottom bar
  is now a real translucent glass capsule (rgba fill + `backdrop-filter`
  with both prefixes, thin outline, top highlight, soft shadow; separate
  light/dark `--nav-*` tokens; solid `@supports` fallback) holding five
  equal tabs — Главная · Аналитика · **Записи** · Счета · Бюджеты. The
  active pill is a light glass lens on the existing blue nav accent,
  positioned purely by CSS (`--nav-index`). A horizontal drag on the
  capsule (Pointer Events, 8px threshold, rAF + `translate3d`, clamped to
  the capsule) previews the nearest tab and springs to it on release,
  routing through the existing `showScreen()`; while held/dragged the pill
  shows a CSS-only "living glass" glint and edge highlight (disabled under
  reduced motion). New **Записи** screen — the full transaction journal in
  chronological order, reusing the Home row renderer and `openSheet()`.
  The "＋" action moves out of the capsule into a small neutral floating
  glass button above it (same `openSheet(null)`). `sw.js` cache bumped
  `finance-v187` → `finance-v188`. New `tests/bottom_nav_glass_drag.test.js`
  (172 checks, incl. a `vm` unit emulation of the gesture).
- **Home hero: live WebGL "liquid fabric" background** (`TASK_054`). A
  single WebGL canvas confined to the hero (`var(--hero-h)`) inside the
  existing `.finance-ambient` layer renders three slowly deforming satin
  folds (2D simplex noise + sinusoidal displacement as a height field,
  finite-difference pseudo-normal, diffuse + specular rim + soft shadow,
  bottom fade into `--hero-bottom`). The shader and lifecycle are ported
  1:1 from Lexcar's `HeroCanvas`; only the palette differs — Finance's own
  violet/lavender set from new `--hero-gl-*` theme tokens (light/dark),
  read into uniforms and updated live on theme change. Performance for
  the iPhone PWA: DPR ≤ 1.5, ~30 fps, `low-power` context, one triangle,
  one draw per frame, paused when the tab is hidden or the hero is out of
  view. If WebGL is unavailable, the shader fails, `prefers-reduced-motion`
  is on or the context is lost, the existing CSS blob background stays as
  the fallback; on success the canvas fades in over 0.9s while the CSS
  layers fade out. UI on top is static. New module `js/ui/hero_canvas.js`
  (17.4 KB / 6.6 KB gzip, no dependencies). `sw.js` cache bumped
  `finance-v185` → `finance-v186`. New `tests/home_hero_webgl.test.js` (99
  checks).
- **Home: thin income/expense ratio bar under the summary row**
  (`TASK_053`). A minimal horizontal pill (`#fcRatio`, 8px tall, no
  text/numbers/legend/card) sits between "Доходы/Расходы/Поток" and
  "Записи" — a green segment (`var(--income)`) for the income share, red
  (`var(--expense)`) for the expense share of the already-selected
  period. New pure `AF.Services.FinanceCard.ratio(totals)` derives the
  shares from the existing `totals()` — no second aggregation, transfers
  already excluded there. Income-only/expense-only periods render a
  solid green/red bar; a period with neither renders a neutral
  `var(--line)` line. `renderFinanceCard()` writes the segment widths and
  a dynamic `aria-label` (e.g. "Доходы 20%, расходы 80%", not shown
  visually) in the same pass already triggered by period/month switching
  and after transaction CRUD — the bar stays in sync with the summary
  without new handlers. `sw.js` cache bumped `finance-v184` →
  `finance-v185`. New `tests/home_income_expense_ratio.test.js` (38
  checks) plus a new block in `tests/finance_card_service.test.js` (10
  checks).

- **Home hero WebGL: volumetric silk waves instead of glossy highlights**
  (`TASK_055`). Shader look only — the `TASK_054` infrastructure
  (lifecycle, pause/resume, context-loss handling, reduced-motion,
  fallback, DPR cap, 30 fps) is untouched. Each wave is now its own large
  shape: a curved crest line (arc + slow noise), width varying along the
  crest, a sharpened ridge with a soft valley on one flank, flowing across
  the hero without a visible seam or loop. Two dominant waves plus a
  weaker third one overlap and add up; lighting is computed once from the
  summed relief (lit/shadow flanks, valley darkening, rim on steep slopes,
  a broad crest highlight tinted milky lavender — no white hotspots). A
  grayscale check confirmed the relief reads as waves without colour.
  Palette tokens tuned (`--hero-gl-top/c3/alpha/light`). `sw.js` cache
  bumped `finance-v186` → `finance-v187`.

### Changed

- **App rebranded to LexMoney** (`TASK_059`). Every user-visible name
  changed from «Финансы» / "A-Lex Finance" / "Alex Finance" to
  **LexMoney**: `<title>`, `apple-mobile-web-app-title` (Home Screen name
  on iPhone), manifest `name`/`short_name`/`description`, `AF.AppInfo.name`
  (drawer footer "LexMoney · v1.1.0"), backup/restore labels, exported
  HTML report title, import-source label, Security screen note, WebAuthn
  `rp.name`, and download file prefixes (`lexmoney_*.csv/.xlsx/.afb`,
  `lexmoney-*.json`). New app icon: `apple-touch-icon.png` (180),
  `favicon-32.png` (32), `icon-192.png`, `icon-512.png` are regenerated
  from the master `lexmoney.png` (1254×1254, Lanczos, no frames/padding).
  `sw.js` cache bumped `finance-v190` → `finance-v191`; `favicon-32.png`
  added to precache, dead `wave-card.jpg` removed from it. Internal
  identifiers (cache prefix `finance-v`, storage key `finance_app`, backup
  format key `app: 'Alex Finance'`, import-source id `alexfinance`, file
  names such as `finance_card_service.js`), the GitHub Pages URL
  `/finance/` and the repository name are intentionally unchanged. New
  `tests/rebrand_lexmoney.test.js` (98 checks).
- **Side-drawer "Total Balance" card removed — now an inline text block
  under the profile row** (`TASK_052`). The glass card wrapper around
  `#drawerBalance` (background, border, shadow, border-radius, blur —
  added in `TASK_050`) is gone; the balance now sits directly on the
  drawer's shared immersive background, right under the profile. The
  "Общий баланс" label lost its uppercase/bold card styling (normal
  case, medium weight); the eye toggle (`#fcEye`) dropped its shrunken
  32×32 override and now uses the same 44×44 base `.fc-eye` as
  Home/Accounts (a real tap target, no circular plaque); the amount
  (`#fcVal`) got a touch larger and bolder (29px/800). No markup, ids,
  or calculation logic changed — `renderFinanceCard()`/`updateFcEye()`
  are untouched. `sw.js` cache bumped `finance-v183` → `finance-v184`.
  New `tests/drawer_balance_inline.test.js` (68 checks).

## [1.1.0] — 2026-09-17

**A-Lex Finance 1.1.0 — first minor release after 1.0.0.** Everything
listed below (`TASK_001` … `TASK_051`) is published on
https://adar4026.github.io/finance/. The version and release date shown
in the side-drawer footer now come from one place — `js/core/app_info.js`
(`AF.AppInfo.version` / `releasedAt`); see "Версии и релизы" in
`AGENTS.md` for the versioning policy (PATCH / MINOR / MAJOR) and the
release checklist.

### Added

- **Single source of version and release date; drawer footer shows
  «A-Lex Finance · v1.1.0 / Обновлено: сентябрь 2026»** (`TASK_051`).
  `AF.AppInfo` (`js/core/app_info.js`) gains `releasedAt` (fixed ISO
  release date, replaces the unused English `releaseDate` string) and
  the display helpers `displayVersion()` → `v1.1.0` and
  `displayReleaseDate()` → `сентябрь 2026` (parsed from the ISO string
  without `Date`, so the device's time zone, locale or current date
  never change the release month). `renderReleaseInfo()` builds the
  two-line footer only from that object and degrades gracefully if a
  stale cached `app_info.js` without helpers is served next to a new
  `index.html`. Footer colour switched to `--muted` (contrast ≥ 3:1 in
  both themes, checked by test), still compact, centred and pinned to
  the bottom. Version policy and release checklist added to
  `AGENTS.md`. New `tests/release_info.test.js` (99 checks). `sw.js`
  cache bumped `finance-v182` → `finance-v183` (cache version is a
  separate entity from the app version).

### Changed

- **Side drawer redesigned: compact, calm, iOS / Apple Wallet style**
  (`TASK_050`). The large gradient profile banner is replaced by a
  compact row (50 px avatar, bold name, muted "Личный профиль", thin
  chevron — same `#drawerHead` → profile). The theme action moved from
  the "Application" group into the header as a small round glass
  sun/moon button — it is the same `#drTheme`/`#drThemeLbl` with the
  same `toggleTheme()` handler (light → dark → system), the icon
  follows `data-theme` via CSS. The coloured square icon tiles are
  replaced by one set of thin graphite line icons (22 px, stroke 1.8,
  `var(--text)`); the three groups (Planning / Analytics / Application)
  are light glass cards on the same `--hero-glass` tokens as the Home
  header, 56 px rows, hairline separators starting after the icon
  area, thin grey chevrons, the notification badge as the only
  coloured element. The drawer background is the same immersive scene
  as Home (`--hero-*` tokens, two softly drifting blobs,
  `prefers-reduced-motion` aware) with a lighter panel shadow; dark
  theme adapts through the same tokens (no hard-coded colours). The
  Total Balance card from `TASK_049` stays in place, restyled as the
  same glass card; the old "Total capital" sparkline card is not
  brought back. The footer is one centred muted line
  ("A-Lex Finance · Version 1.0.0"), pinned to the bottom when content
  fits and scrolling on small screens. A ≤359 px media query keeps all
  labels untruncated at 320 px. No routes, data, menu items or handlers
  changed. `sw.js` cache bumped `finance-v181` → `finance-v182`.

- **Home made more compact: the Total Balance block removed from the
  screen, Income/Expenses/Cash Flow moved up, Total Balance relocated to
  the side drawer** (`TASK_049`). The Home screen used to show, right
  under the month switcher, a `.hero-balance` block with the "Total
  Balance" label, the large sum, the month-over-month change line, and
  then the Income/Expenses/Cash Flow row. The label/sum/change part is
  removed from Home entirely — Income/Expenses/Cash Flow now sits
  directly under the month switcher, immediately followed by the
  "Records" section. The removed elements are not deleted or
  recalculated: `#fcVal`/`#fcChg`/`#fcEye` are moved as-is into a new
  compact card in the side drawer (`#drawerBalance`, between the profile
  card and the "Planning" group) — same ids, same `renderFinanceCard()`,
  same eye toggle, no duplicated calculation logic. `sw.js` cache bumped
  `finance-v180` → `finance-v181`.

- **Analytics, Accounts and Budgets brought into the same immersive
  design language as Home** (`TASK_048`). The fluid ambient background,
  transparent header, card-free period segment and the Home month
  switcher (`TASK_047`) now extend to all four main screens through one
  shared scope instead of Home-only rules — one background layer, one
  header/segment ruleset, one month-switch component, reused as-is (same
  tokens, animation, dark theme, `prefers-reduced-motion`). The purple
  "Total capital" card on Accounts and the "Budget remaining" card on
  Budgets are replaced by the same card-free `.hero-balance` component
  the Home balance uses; on Analytics, the expense/income segment and
  donut chart sit directly on the background instead of inside a white
  panel, while the category legend and the three chart panels below keep
  their cards. The only JS touched is the container class name in
  `renderBudgets()` — every id, handler, calculation and chart is
  unchanged. `sw.js` cache bumped `finance-v179` → `finance-v180`.

- **Home redesigned as an immersive hero dashboard instead of stacked
  white cards** (`TASK_047`). The top of the Home screen — the period
  segment, month switcher, total balance and the Income/Expenses/Cash
  Flow row — used to sit inside separate white cards (`.periods`,
  `.fincard`, three `.cib2` tiles). It is now one continuous scene over a
  calm animated fluid background (four soft radial-gradient blobs in the
  app's existing blue/cyan palette, motion limited to `transform` at four
  independent durations — 16/21/25/30s — compositor-only, `filter:blur`
  avoided for Safari/PWA performance, and a `prefers-reduced-motion`
  fallback keeps the layered gradient static instead of removing it). The
  header goes transparent with a compact glass search capsule and a glass
  analytics button, the period segment loses its card background (the
  active tab becomes a soft glass capsule on the same indicator element),
  the month arrows grow to a full 44×44 touch target, and the balance
  becomes the page's visual centerpiece — large, card-free — with Income/
  Expenses/Cash Flow laid out in a three-column grid with hairline
  dividers instead of tiles. The transaction list below keeps its
  existing cards (entities still benefit from separation) and is
  functionally untouched, as is every other screen. The background layer
  sits behind the sticky header and scrollable content, is
  `aria-hidden`/`pointer-events:none`, and only renders while Home is
  active. `sw.js` cache bumped `finance-v178` → `finance-v179`.

- **App icon replaced with the wallet/"AF" logo** (`TASK_040`). The
  production icon (`icon-512.png`, `icon-192.png`, `apple-touch-icon.png`,
  `favicon-32.png`) now uses the user-approved logo — a green leather
  wallet embossed with "AF" on a white iOS squircle — sourced from
  `IMG_4615.jpg`, replacing the previous chart/arrow design
  (`TASK_012`). The artwork itself was not redrawn; processing was limited
  to converting the embedded Display P3 profile to sRGB, removing the
  neutral-gray mockup/screenshot background around the squircle (replaced
  with the same white as the badge itself — not a new color) and padding
  the 800×787 source to a square without cropping the composition.
  `manifest.json`/`index.html` needed no changes — file names and sizes
  are unchanged. `sw.js` cache version bumped (`finance-v169` →
  `finance-v170`) since the cached icon bytes changed.

- **Main screens background tinted mint-gray-green** (`TASK_039`, small
  point fix, not part of the `TASK_025` plan). The background behind Home,
  Analytics, Accounts and Budgets was almost white (`#f2f2f7`) and gave
  white cards little separation. Replaced with a soft vertical gradient —
  a more saturated cool mint (`#D1E4DB`) at the top fading smoothly into a
  light gray-green (`#EBF0ED`) — scoped to a new token so the shared
  `--home-bg` token (used by Profile, Security, Categories, the drawer,
  and the transaction page) is untouched. Dark theme is pixel-identical to
  before.

### Changed

- **Home transaction cards show the full description instead of truncating it** (`TASK_046`). The transaction title (category) and subtitle
  (time · subcategory/payee · note) on the Home screen no longer clip with
  an ellipsis — they wrap onto as many lines as needed, and the day card
  grows to fit automatically (no container had a fixed height, so no
  markup or JS changes were needed). The icon and the account/amount
  column stay vertically centered against the taller row and never overlap
  the wrapped text. The account/payment-method label intentionally keeps
  its single-line ellipsis with a bounded width — unlike the description,
  it is a short tag, and this guards against horizontal scrolling from an
  abnormally long account name. `sw.js` cache bumped `finance-v177` →
  `finance-v178`.

### Added

- **Time column in CSV export and import** (`TASK_045`). CSV export now
  writes a 13th "Время" column at the end of the row (existing column
  positions 0–11 are untouched, per the `TASK_015` ОВ-3 contract) with the
  transaction's `time` field, blank when absent. Import recognises the
  column through the existing column-mapping mechanism (no UI markup
  changes needed — the mapping screen is driven by the field list) and,
  when there is no dedicated time column, falls back to extracting `HH:MM`
  from the date cell itself ("01.02.2024 14:30", common in bank and Money
  Flow exports). Parsing goes through `AF.Services.TxTime.normalize` with
  its own fallback when that service is unavailable. Round-trip verified:
  exporting and re-importing the same file restores `tx.time` exactly;
  duplicate detection is unaffected (time is intentionally not part of the
  fingerprint). `sw.js` cache bumped `finance-v176` → `finance-v177`.

- **Transaction time and newest-first order within a day** (`TASK_044`).
  Transactions now carry an optional `time` field (`'HH:MM'`, device local
  time; `date` stays `'YYYY-MM-DD'`, schema version unchanged, empty means
  the key is absent). The transaction page has a new "Время" row after
  "Дата" — a native `<input type="time">` prefilled with the current local
  time for a new transaction and editable; the default date is now local
  too (was UTC via `toISOString`). Old records without a time are left as
  they are (no time is invented, the date is untouched) and show "—" in
  the editor. Day-grouped lists (Home, All transactions, category, account,
  search) sort each day by time descending via a new pure service
  `AF.Services.TxTime`; entries with a time sit above entries without, and
  entries without a time keep a stable creation order derived from the id
  (numeric `Date.now()` ids or the base36 stamp of `t…` ids) — this also
  fixes the root cause of "new entries at the bottom of the day": the old
  `b.id-a.id` comparator produced `NaN` for the string ids introduced in
  `TASK_026`. The time is shown unobtrusively as the first item of the
  row subtitle (`19:30 · Mercadona`). `sw.js` cache bumped
  `finance-v175` → `finance-v176`.

- **Amount entry via the iOS system keyboard** (`TASK_043`). The amount on
  the transaction page is now a real `<input type="text" inputmode="decimal"
  enterkeyhint="done">` — tapping it opens the iPhone's native numeric
  keypad with a decimal key; the keypad's tactile feedback comes from iOS
  itself (Settings → Sounds & Haptics → Keyboard Feedback → Haptic) — the
  app does not emulate vibration. Input rules live in a new pure service
  `AF.Services.AmountInput`: comma as the primary separator (dot accepted),
  a single separator, at most two decimals, a transient `45,` allowed while
  typing, and normalisation on "Done" (`45,5 → 45,50`, empty → `0`, never
  `NaN`). A compact "Калькулятор · Готово" bar sits above the system
  keyboard (positioned via `visualViewport`); transfer sides are native
  fields too. The arithmetic calculator is kept as an optional mode opened
  from a button under the amount, its markup and logic unchanged. Data
  model, save, export/import and analytics are untouched. `sw.js` cache
  bumped `finance-v174` → `finance-v175`.

- **Haptic feedback service for the transaction keypad** (`TASK_042`).
  iOS/WebKit has no `navigator.vibrate`, so the keypad's previous
  "vibration" was silent on iPhone. A new `AF.Services.Haptics`
  (`js/services/haptics_service.js`) centralises tactile feedback:
  `navigator.vibrate` on Android, an attempted iOS WebKit `<input switch>`
  toggle trick, and a silent no-op elsewhere. **Field test on iPhone
  (iOS 26.6.2, Home-Screen PWA) showed no haptic** — there is no working
  web mechanism for the Taptic Engine on iPhone; real haptics require a
  native shell (Capacitor `@capacitor/haptics`), for which this service is
  the single call site. Every keypad key (digits, decimal, ⌫, C,
  `+ − × ÷`) and "Готово" give one light tap at touch-down (`pointerdown`,
  no duplicate on `click`); a successful save (✓ / "Сохранить") gives a
  slightly stronger two-pulse success feedback, only after the write
  succeeded. No sound, no network, no changes to input/calculation/save
  logic. `sw.js` cache bumped `finance-v173` → `finance-v174`.

- **"Создать резервную копию" can now save through the OS-native "Save
  As" dialog** (`TASK_038B`, small follow-up to `TASK_038`), via the File
  System Access API when the browser and platform support it — letting the
  user pick iCloud Drive, a local folder, or any other system location
  through the OS's own picker. The app never hardcodes an iCloud path and
  never calls iCloud APIs directly; the choice is entirely the user's, made
  in the system dialog. Where the API is unavailable, the existing browser
  download to Downloads keeps working unchanged. Cancelling the system
  dialog is treated as a no-op, not an error — no toast, no state change.

### Changed

- **Export screen copy tweaked** (`TASK_038A`, small follow-up to
  `TASK_038` — no logic changed). The CSV import card no longer names
  Money Flow specifically; it now reads "Из приложений и банков,
  поддерживающих CSV" (from apps and banks that support CSV). The backup
  card copy was tightened to "Создать резервную копию / Все данные
  приложения · .afb".

### Added

- **Export, import and restore are now three separate things** (`TASK_038`,
  absorbs the reserved `TASK_034`/M-9). The "Экспорт и копии" screen used to
  mix them: export shared a screen with backup, and CSV import was hidden in
  Settings. Now the screen reads top to bottom as Экспорт → Импорт данных →
  Резервные копии, with restore visually marked as destructive, and each
  path has an explicit contract — **export never writes**, **import merges**,
  **restore replaces**.
- **A real CSV import wizard** with four steps — file analysis → column,
  account and category mapping → preview → result. Nothing is written to the
  database until the button on the preview step; every earlier step works on
  a plan held in memory. The wizard reports what it found (rows, period,
  currencies, accounts, categories, detected source, encoding and delimiter),
  auto-maps what it recognises, and lets you correct anything it got wrong.
- **Duplicate detection.** Re-importing the same file now adds nothing. The
  fingerprint combines date, type, amount, currency, account, category and
  payee — and, for a transfer, both accounts — and is held as a multiset, so
  two genuinely identical coffees on the same day still import as two
  operations while a repeated file imports as zero.
- **Undo import.** Entities created by an import carry an `importBatchId` and
  are listed in a new `importBatches` journal, so the result screen can
  remove exactly what that import added. An account or category is kept if
  one of your own transactions has since started referring to it.
- **Excel export is now a real `.xlsx`** instead of an HTML table served with
  an `.xls` extension. Dates are dates and amounts are numbers, so sorting,
  filtering and summing work in the file itself. Written without any
  dependency: a minimal OOXML package inside a hand-built ZIP.
- **Export periods**: current month, previous month, current year, previous
  year, all history, and a custom range.
- **Backup files carry an envelope**: format identifier, backup version,
  schema version, app version, creation time, entity counts and an FNV-1a
  checksum over a canonical serialisation. Restore shows all of it in a
  preview before anything is replaced. Old backups (`{app,data}`) and bare
  state files still restore exactly as before.

### Changed

- **Restoring a backup is now a checked sequence, not a `confirm()`**: read
  and validate the file → show a preview → automatically save a safety copy
  of the current data → migrate → write → **re-read from storage and verify
  the counts** → only then report success. If the verification does not
  match, the previous database is put back from the last successfully saved
  snapshot. A corrupted, truncated, foreign or newer-than-the-app file is
  refused with a plain-language reason and leaves the database untouched.
- **CSV files are decoded properly.** Reading used to be UTF-8 only, so a
  bank or Money Flow export saved in windows-1251 silently turned into
  mojibake that ended up in category names. Encoding is now detected
  (UTF-8 → windows-1251 → UTF-16, BOM handled), the delimiter is chosen by
  actually parsing candidate rows rather than counting characters in the
  first line, and quoted values keep their commas and line breaks.
- **Import no longer creates entities while parsing.** Accounts and
  categories used to be pushed into the state inside the parse loop, before
  the user had seen a single number. The import is now built as a plan
  against a clone and committed in one write, so a parse failure, a
  validation failure or a storage failure all leave the database exactly as
  it was.
- **Account and category matching is normalised** (case, spaces, punctuation,
  diacritics) and understands a short bilingual synonym list, so `Groceries`
  maps onto your existing «Продукты» instead of becoming its twenty-first
  near-duplicate. Every mapping decision is shown and can be overridden.
- **No `confirm()` on the import and restore paths** — both now have real
  screens, and errors use the app's existing toast mechanism.

### Fixed

- **Saving is now atomic and never reports success it did not achieve**
  (`TASK_026`, closes the Critical finding C-1 of the `TASK_025` audit):
  the UI wrapper `save()` used to discard the `Result` returned by
  `AF.Store.save()`, so a failed write — most realistically a full
  `localStorage`, since receipt photos live as data URLs inside the same
  `finance_app` record — still produced the ordinary "Расход добавлен ✓"
  toast while the transaction existed only in memory and disappeared on the
  next reload. `save()` now returns the same `Result`, and every CRUD path
  (transactions, transfers, accounts, account groups, categories,
  subcategories, budgets, goals, reminders, auto-posted operations,
  settings, passcode and biometrics, demo data, full reset, CSV and JSON
  import, backup restore) stops before its success toast, before closing
  its form and before the success haptic. On failure the in-memory state is
  rolled back to the last successfully saved snapshot (`AF.Store.snapshot`
  / `AF.Store.rollback`, restoring in place so closure references stay
  valid), so an unsaved entry never reaches the capital, analytics or
  budgets, an unsaved edit leaves no partially modified object, and an
  unsaved deletion does not make the record vanish. The form stays open
  with everything the user typed — amount, note, payee, attached receipt —
  and a retry saves exactly once: the id of a new transaction is issued
  once per form (`aTxId`), and a `txCommitted` latch closes the window in
  which a double tap could slip through (`closeSheet()` goes through
  `history.back()`, which is asynchronous).
- **Storage failures are told apart and explained in plain language**
  (`TASK_026`): `AF.Store.save()` now returns typed errors —
  `QUOTA_EXCEEDED` (recognised across `QuotaExceededError`,
  `NS_ERROR_DOM_QUOTA_REACHED` and the legacy codes 22 / 1014),
  `SERIALIZATION_FAILED` (a throwing `JSON.stringify`) and
  `STORAGE_FAILED` (storage unavailable, e.g. private mode). A full
  storage reads "Не удалось сохранить данные: хранилище приложения
  заполнено. Удалите ненужные фотографии чеков или создайте резервную
  копию." — no exception names, no stack traces and no invented byte
  limit. The message reuses the existing toast component in a deliberately
  more visible variant (`.toast.err`): white on red in both themes,
  multiline, kept clear of the safe area, and dismissed by tap instead of
  vanishing on a timer.
- **Import and backup restore can no longer destroy the existing database**
  (`TASK_026`): both used to replace `state` before writing, so a failed
  write left memory and storage disagreeing while the user was told the
  data had been loaded. The candidate database is now assembled separately
  and adopted only after a successful write; CSV import rolls back both the
  added transactions and any categories or accounts created along the way.
  Duplicate ids inside an imported file are re-issued (`dedupeIds`) so an
  imported record cannot silently overwrite an existing one.
- **Collision-safe identifiers** (`TASK_026`, closes M-8): the three
  competing generators (`Date.now()`, `Date.now()+Math.random()+k`,
  `'c'+Date.now().toString(36)`) are replaced by a single `AF.Ids`
  (`js/core/ids.js`) — timestamp plus a process counter plus a random tail,
  so entities created within the same millisecond can no longer share an
  id, with `unique()` additionally guaranteeing no collision inside the
  target collection. `crypto.randomUUID()` is used when available and has a
  full fallback (it only exists in secure contexts and not in every Safari
  version). Entity prefixes are now distinct — goals and account groups
  both used to start with `g`. Existing user ids are deliberately left
  untouched; no data migration is part of this task.
- **`Math.min(...array)` over unbounded transaction lists replaced with an
  iterative form** (`TASK_026`, closes M-10): argument spreading is limited
  by the stack size, so a long history could throw `RangeError` and take
  down the screen. NaN semantics are reproduced exactly — the related H-6
  fix belongs to `TASK_027` and is intentionally not mixed in here.

### Added

- **Security screen rebuilt as a standalone Apple-style screen, with its
  settings made real** (`TASK_023`): the security screen moved out of the
  old modal `.detail-sheet` (a "🔐 Безопасность" header and two coarse
  toggle rows) into a full-screen page in the same visual language as
  Profile, Accounts and Budgets — `var(--home-bg)` background, white
  cards with `var(--fincard-shadow)` and a large radius, hairline inset
  separators, a large circular back button with a thin outline and an SVG
  chevron, a centred title and the calm "Ограничение входа в приложение"
  subtitle. No emoji, no gradients, no stray colour.

  The larger half of the task was behaviour, not looks: the brief
  explicitly ruled out fake security, so every row is either genuinely
  wired up or honestly marked unavailable. The passcode reuses the
  existing machinery untouched (`state.pinHash` is a salted SHA-256, with
  the same `pinStart`/`pinKey`/`pinComplete` state machine), and gains a
  separate "Изменить защитный код" row. Face ID is new — the app had no
  biometric code at all — and is built on a real WebAuthn platform
  authenticator (`authenticatorAttachment:'platform'`,
  `userVerification:'required'`), which on iOS is the system Face ID /
  Touch ID prompt; availability comes from
  `PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()`,
  and when there is no platform authenticator the row reads "Недоступно
  на этом устройстве" with a disabled switch rather than pretending. The
  unlock screen gains a "Разблокировать Face ID" button, with the keypad
  still a full fallback. A footnote on the screen states plainly what the
  protection is: a local entry lock on this device, with the code stored
  only as a hash and the app's data not encrypted by either mechanism.

  "Запрашивать" (Сразу / 1 / 5 / 15 минут / 1 час) is new and actually
  changes when the app locks. Until now the app only locked on a cold
  start, so a delay setting would have been decorative — the exact thing
  the brief forbids. Backgrounding now records a timestamp on
  `visibilitychange`/`pagehide`, and the decision is made by a pure
  `AF.Services.Security.shouldLock()`. Widget data access is rendered as
  an honest disabled state with an explanation: the PWA has no widgets
  (`manifest.json` has no `widgets` field and nothing exchanges data with
  one), so the setting is not stored at all — persisting a flag that
  influences nothing would advertise protection that does not exist. The
  pre-existing "Скрывать суммы" setting was not dropped; it moved into
  its own "Приватность" card.

  The dependency rules live in a new pure service,
  `js/services/security_service.js`, rather than in click handlers:
  biometrics cannot be on without a passcode (re-checked on every
  normalisation, so an enabled state survives neither an `.afb` restore,
  nor a JSON import, nor hand-editing `localStorage`), enabling Face ID
  without a code leads to creating one, turning the code off clears
  biometrics and the stored credential id, and an unknown delay, a
  missing or malformed timestamp, or a clock moved backwards all fail
  secure. Normalisation runs from `AF.Store.migrate()` behind a
  service-presence check — the same compatibility invariant as `TxMeta`
  (`TASK_015` §0). `SCHEMA_VERSION` stays at 3: the new keys are
  optional, their absence means safe defaults, and normalisation is
  idempotent, so no user data migrates.

  Switches are native `<button role="switch">` elements with
  `aria-label`, `aria-checked`, a visible focus ring, smooth animation
  and focus preserved across re-renders; the on state uses the calm teal
  `#30b0c7` already used for the security icon chip in Profile. Security
  did **not** return to the "Ещё" drawer — Profile remains its only entry
  point. Service worker cache `finance-v165` → `finance-v166`. Tests: 885
  passing across 12 files (up from 709 across 10).

  Not verified instrumentally: the actual Face ID system prompt and
  biometric unlock — the headless preview browser cannot display it and
  `navigator.credentials.create()` hangs there — so that needs confirming
  on a real iPhone.

- **Optional transaction metadata: payee, tags and location**
  (`TASK_015`): a transaction can now carry three optional fields —
  `payee` (the shop or counterparty), `tags` (a list of labels) and
  `location` (free text only; no GPS, no geolocation permission, no maps
  and no external services). The groundwork was already half-present at
  the import/export boundary but missing from the model itself: the CSV
  header in `export_service.js` had always listed `Контрагент`, `Метки`
  and `Место` while exporting them as empty strings, and CSV import
  recognised payee and place columns only to squash them into the note
  field. That gap is what this task closes.

  Storage follows an "empty means no key" rule — a blank value deletes
  the key rather than storing `''`/`[]`, so an old transaction and a new
  one with an empty payee are structurally identical. All normalisation
  rules live in one new pure service, `js/services/tx_meta_service.js`
  (trim, whitespace collapsing, code-point-aware truncation so emoji
  aren't cut in half, case-insensitive tag de-duplication, `#` stripped
  from stored tags and only rendered in the UI, limits of 80 / 10×24 /
  120 characters). The schema version moved 2 → 3, with normalisation
  running inside `AF.Store.migrate()` — the single choke point every data
  path already goes through (app start, `.afb` restore, JSON import, CSV
  import). No backfill is attempted on old notes, and rolling the app
  back does not lose data, since the older code never strips keys it
  doesn't recognise.

  In the form the payee sits as the last row of the main card, with tags
  (as chips, committed by Enter or comma — space stays available for
  multi-word tags) and location in the details card. Payee offers
  autocomplete computed from existing transactions, with no separate
  table or directory: matches are case-insensitive, ranked by frequency
  then recency, and the stored spelling is reused — but only when the
  user explicitly picks a suggestion; typed text is never silently
  rewritten. Payee is hidden for transfers, since a transfer moves money
  between the user's own accounts and the "To account" field already
  fills that role; tags, location and note stay available there. Search
  now covers all three fields (a leading `#` in the query is ignored),
  and the payee appears as a secondary line in transaction lists — tags
  and location deliberately do not, to keep the cards readable.

  Because a temporarily mismatched set of files from GitHub Pages/Fastly
  must never break the app (the lesson from `TASK_014`), `index.html`
  contains no direct `AF.Services.TxMeta` calls at all — everything goes
  through a `txMeta()` helper with fallback normalisation, `migrate()`
  checks the service exists before using it, and `export_service.js`
  doesn't depend on it in the first place. Verified by deleting the
  service at runtime: the form still opens, saves, searches, renders and
  exports, with no console errors.

### Fixed

- **Budgets hero card: "Потрачено/Лимит" text was grey instead of white**
  (`TASK_024`): the hero card gets `class="capital bud-hero"`, and
  `.capital{color:#fff}` colours its text white by inheritance — but a
  second, unrelated rule, `.bh-foot{color:var(--muted2)}` (originally
  written for an unused `.bh-head`/`.bh-title`/`.bh-sub` trio), set
  `color` directly on the "Потрачено €… / Лимит €…" row. A color set
  directly on an element always wins over one inherited from an
  ancestor, regardless of the ancestor rule's specificity, so the row
  rendered muted grey on the purple-to-teal gradient instead of white.
  Fixed with an explicit `color:#fff` on `.bud-hero .bh-foot`, which
  overrides the generic rule outright. Service worker cache
  `finance-v166` → `finance-v167`.

- **Demo data referenced non-existent category ids** (`TASK_016`):
  `loadDemo()` had drifted out of sync with the category taxonomy —
  `realty`, `income_main`, `products`, `prius`, `flat`, `clothes`,
  `beauty`, `tech` and `subscriptions` were never valid ids, so every
  demo transaction rendered as the fallback "Другое ❓". The taxonomy
  itself was extracted from an inline `index.html` constant into a new
  pure `js/services/category_taxonomy_service.js` (values unchanged,
  same pattern as the earlier `period_service.js`/`tx_form_service.js`
  extractions), and demo-transaction generation moved into a new pure
  `js/services/demo_data_service.js`, so a test
  (`tests/demo_data_service.test.js`, 239 checks) can verify every
  category/subcategory id the generator uses actually exists, that no
  demo transaction ever falls back to "Другое", and that the generated
  data is already schema-v3-normalized and exports cleanly. `state.budgets`
  and the demo `state.reminders` were fixed the same way, on the same ids.

- **Search had no Unicode diacritic normalization** (`TASK_016`):
  `Gijón` would not match a search for `gijon`. A new pure
  `js/services/search_service.js` (`AF.Services.Search.
  normalizeSearchText`) does NFD decomposition + combining-mark removal
  + lowercasing, applied to both the indexed transaction text
  (`txSearchText()`) and the user's search terms (`runSearch()`) — the
  displayed query text and all transaction data are untouched, only the
  comparison is diacritic-insensitive. Deliberately does not transliterate
  (Cyrillic `Овьедо` still won't match `Oviedo`) and does not fold `ß` to
  `ss`. Degrades safely to plain lowercase+trim if the service or
  `String.prototype.normalize` is unavailable — never throws. 37 new
  tests in `tests/search_service.test.js` cover Spanish diacritics,
  composed/decomposed Unicode, Cyrillic, the TASK_015 metadata fields
  (payee/tags/location/note), AND-semantics of multi-term queries, and
  the no-`normalize()` fallback.

- **CSV export wrote the subcategory into the "Контрагент" column**
  (`TASK_015`): the expense/income row in `export_service.js` emitted
  twelve values against twelve headers, so the count matched and nothing
  ever flagged the mismatch — but position 5, labelled `Контрагент`, held
  `_subName()`. The subcategory now joins the category column as
  `Категория / Подкатегория` (the Money Flow hierarchy format that
  `resolveCatSub` already parses back), and position 5 carries the payee.
  A new `tests/export_service.test.js` locks the exact field order and
  contents, including quoting of values containing commas, quotes,
  semicolons and newlines, and a full export → import round trip; the
  test was written against the old behaviour first to prove it actually
  reads field positions. CSV import gained a `Метки` column and a
  `resolveCatPath()` helper for the hierarchy, and it no longer merges
  payee and place into the note — the note now holds only the note
  column. Files without the new columns import exactly as before.

- **White/dark strip below the entire app in standalone PWA — the real
  root cause, finally** (`TASK_011`): five previous attempts
  (`TASK_006`–`TASK_010`) tried fixing this by adjusting `html`/`body`/
  `.app` sizing and positioning, none of which worked because they were
  all fixing the wrong layer. Built a temporary debug build (contrasting
  background colors per root layer, plus a live on-screen panel reading
  `innerHeight`, `document.documentElement.clientHeight`,
  `visualViewport`, real `env(safe-area-inset-*)`, and
  `getBoundingClientRect()` for every root element) and measured it on the
  user's real iPhone in standalone mode. The data was conclusive:
  `html`/`body`/`.app`/`#scrollArea` all covered their viewport perfectly
  (bottom = 759 on every one of them, no discrepancy) — but the device's
  physical screen was 812px tall. The 53px gap matched
  `env(safe-area-inset-top)` exactly. Cause:
  `<meta name="apple-mobile-web-app-status-bar-style"
  content="black-translucent">` — in standalone mode this makes the
  WebView's own viewport *shorter* than the physical screen by exactly the
  status-bar height (content draws under a translucent status bar at the
  top, but the viewport itself doesn't extend to the true bottom edge), so
  no amount of CSS inside the page could ever paint that region — it's
  physically outside the page's viewport, and iOS was filling it with the
  document's background color (which is why it changed with the theme).
  Fixed by changing the status bar style to `default`, which makes the
  WebView occupy the full physical screen. The temporary debug build
  (`debug-safearea.js` and its include line) was fully removed afterward.
  Re-adding the PWA icon to the home screen is required to see the fix,
  since iOS caches this meta tag's effect at install time.
- **White strip below the entire app, down to the true screen edge —
  actual root cause** (`TASK_010`): `TASK_009` fixed the background
  inside `#scrollArea` (under the Home screen specifically), but the user
  reported the real gap sits *outside* the whole `.app`, extending to the
  iPhone's true bottom edge — a safe-area coverage problem, not a Home-
  screen background problem. Confirmed the `<meta viewport>`
  `viewport-fit=cover` was present and unmodified the whole time (not the
  cause). The actual cause: `TASK_006`/`TASK_007` set `body` to
  `position:fixed;inset:0` while *also* giving it an explicit `height`
  (`100%`/`100vh`/`100dvh`) — an explicit height conflicts with (and wins
  over) the implicit sizing `inset:0` alone would produce from anchoring
  to all four true viewport edges, and on some iOS states that explicit
  height computed shorter than the real safe-area-covered screen, clipping
  `body` short of the true bottom edge (explaining why `TASK_007` made the
  gap *worse*, not better). `TASK_008` removed `position:fixed` entirely
  instead, which also doesn't reliably guarantee coverage under
  `env(safe-area-inset-bottom)`. Fixed by keeping `position:fixed;inset:0`
  but dropping the conflicting explicit `width`/`height` — the box is now
  sized purely by its anchor to the four true viewport edges, which
  `viewport-fit=cover` guarantees includes the safe area. `.app` inherits
  the now-correct full height. `TASK_006`'s fixed header and `TASK_009`'s
  Home-screen background fix are both unaffected.
- **White gap under the bottom nav on the Home screen — actual root
  cause** (`TASK_009`): `TASK_007`/`TASK_008` fixed the wrong layer (the
  `html`/`body` viewport height/positioning) — they didn't touch the real
  cause, which is why the user still saw the gap on a real iPhone after
  both. The actual issue: the space reserved for the floating bottom nav
  is `padding-bottom` on `#scrollArea` (added in `TASK_006`), which sits
  outside `#scrRecords`'s own box — and `#scrRecords{background:
  var(--home-bg)}` (`TASK_003`) only paints its own box, not that
  padding. `#scrollArea` itself never had a background, so that reserved
  strip (including the safe-area zone under the nav) fell through to
  `body`'s plain background instead of continuing the Home screen's own
  light-gray tint. Fixed with one pure-CSS rule —
  `.scroll-area:has(>#scrRecords.active){background:var(--home-bg)}` —
  which paints `#scrollArea`'s background (padding included) to match the
  Home screen whenever it's active, and leaves it transparent (unchanged
  behavior) on every other screen. No JS or screen logic touched; reacts
  to the existing `.active` class already toggled by `showScreen()`.
- **Bottom nav pushed up with a wider white gap below it** (`TASK_008`):
  `TASK_007`'s `position:fixed` + `100dvh` fix for the white line (below)
  turned out to make things worse on a real iPhone — the fixed `body`'s
  computed height came out shorter than the actual visible area, so the
  bottom nav (unchanged since `TASK_004`, confirmed via `git diff`)
  visually sat higher than usual, with a wider blank gap below it down to
  the true screen edge. Since all real overflow was already isolated
  inside `#scrollArea` (`TASK_006`), `body` never actually has content
  taller than itself — so plain `overflow:hidden` (no `position:fixed`, no
  `dvh` sizing trick) is enough to prevent any scroll/rubber-band on it.
  Reverted `body`/`html` to normal in-flow `height:100%` — the bottom nav
  (`position:fixed`, anchored via `env(safe-area-inset-bottom)`) once
  again sits flush with the true bottom edge as it did originally. The
  `TASK_006` fixed-header behavior is unaffected.
- **White line at the bottom of the screen on iPhone/PWA** (`TASK_007`):
  a side effect of `TASK_006`'s fixed `html`/`body` — their height was set
  to `100%` with no background color on `html`. On iOS Safari the layout
  viewport height (`100%`/`100vh`) doesn't always match the actual visible
  area when the Safari toolbar shows/hides, so the fixed `body` could fall
  short of the true bottom edge, exposing `html`'s default white
  background as a thin line. Fixed by switching `html`/`body` height to
  `100dvh` (with a `100vh` fallback) — `dvh` tracks the real visible area
  live — and giving `html` a `background:var(--bg)` as a safety net so any
  residual gap blends into the theme instead of showing white. The
  `TASK_006` fixed-header behavior itself is unaffected.
- **Header no longer moves during iOS rubber-band overscroll** (`TASK_006`):
  the top bar (avatar/search/analytics) used to visibly slide down along
  with the content during pull-down/elastic overscroll on iOS/PWA, even
  though it used `position:sticky`. Root cause: the whole document
  (`html`/`body`) was the scrolling element, and WebKit shifts
  sticky/fixed elements along with the rest of the layout viewport during
  elastic bounce of the document itself. Fixed by making `html`/`body`
  non-scrollable (`position:fixed`, full viewport) and introducing a
  single dedicated scroll container (`#scrollArea`, wrapping the period/
  month sub-header and all screens) below the header — the header is now
  physically outside the scrolling region, so it cannot move regardless
  of rubber-band inside it. Updated the collapsing-header "scrolled"
  material-background listener and the account/category drag-and-drop
  auto-scroll-at-edge logic to target `#scrollArea` instead of
  `window`/`document.scrollingElement`, since that's now the real
  scrolling element. Bottom nav, safe-area insets, light/dark theme, and
  all overlays/sheets (already independent, fixed-position elements)
  are unaffected.
- **Month switch — plain chevron arrows** (`TASK_005`): the Home screen's
  finance-card month switcher (`#fcMonthPrev`/`#fcMonthNext`) now uses a
  vector chevron icon instead of a plain, borderless `‹`/`›` glyph —
  matching the user's reference (a standard iOS-style back chevron). An
  initial iteration added a round thin-outline button around the chevron;
  a follow-up simplified it further by request — no circle, background, or
  outline, just the chevron itself, same tap target. The active arrow uses
  the existing `var(--nav-blue)` "system blue" token (same one used for
  the bottom nav's active tab); the disabled arrow uses `var(--muted2)`
  with reduced opacity — both reused tokens, no new colors. Purely a
  restyle of the two buttons: click handlers, the disabled/hidden state
  for the current/custom period, and aria-labels are unchanged.
- **Home transaction list — iOS light redesign** (`TASK_004`): the recent-
  transactions block on the Home screen (`#recentList`) is now a light,
  minimalist iOS-style list — neutral gray screen background (already
  `var(--home-bg)`), each day grouped into its own pure-white rounded card,
  rows separated by a thin hairline that starts after the left avatar
  rather than running under it. Per row: the existing category/account
  avatar stays on the left untouched; the operation title (category +
  subcategory) is bold and dark in the center, with any extra detail (note,
  receipt icon) in smaller gray text below it; the account name with its
  own avatar sits in small gray text above the amount on the right; the
  amount is calm red for expenses, calm green for income, neutral gray for
  transfers. The previous full-row category-tinted background wash is
  removed — no bright gradients, heavy shadows, full-row color fills, or
  thick borders. Purely visual: implemented via new, isolated
  `homeGroupedTxHtml()`/`homeTxRow()` functions and `.home-*` CSS classes
  that reuse the same underlying data and helpers (`catById`, `subcatById`,
  `fmtCur`, `signed`, `dayLabelFull`, …) as before — the shared
  `groupedTxHtml()`/`txRow()` and `.tx`/`.daycard` styles used by "All
  transactions", category, account, and budget screens are untouched, so
  those screens look exactly as before. Sorting, grouping-by-day, period
  filtering, calculations, and the row tap-to-edit handler (`openSheet`)
  are all unchanged. The main finance card (`TASK_003`/`TASK_003A`) was not
  touched.
- **Home period sync & glass segment** (`TASK_003A`): the Day/Week/Month/
  Year/Period tabs above the Home screen now drive the same finance card
  introduced in `TASK_003` — switching tabs recalculates capital, change,
  and income/expense/flow for the selected range. Root cause: the card
  previously used its own isolated `cardMonth` state, never connected to
  the shared tab switcher. Fixed by removing `cardMonth` and routing the
  card through the same shared `period`/`anchor` used by the transaction
  list, Analytics and Budgets; the range math itself was extracted from
  inline code into a new pure module `js/services/period_service.js`
  (`AF.Services.Period`) so Day/Week/Month/Year/Period boundaries are
  unit-tested (local time, Monday-start week, midnight-safe). The arrows
  above the card now move the shared anchor and disable the "next" arrow
  once the range would be fully in the future. The active segment capsule
  (`День/Неделя/Месяц/Год/Период`) no longer uses a solid purple fill — it
  now reuses the bottom tab bar's Liquid Glass tokens (`TASK_002`) with a
  geometry-driven sliding indicator, in both themes. The card stays compact
  (no chart — tried again per this task's spec, dropped again after review,
  same call as `TASK_003`); its label is now "Общий баланс" (was "Общий
  капитал"), and the balance figure is smaller than the original design and
  colored with the app's existing blue accent (`--nav-blue`, reused from
  the bottom tab bar / active segment text) instead of the default text
  color. Analytics and Budgets are unaffected (unchanged `navrow`/purple
  capital card).
- **Main finance card redesign** (`TASK_003`) on the Home screen: a compact
  white card (no more purple gradient) with total capital + eye button, a
  month-over-month change line (amount + %, colored by sign), and the three
  income/expense/flow stats (now colored green/red/neutral by sign, with
  thin dividers between them). A compact independent month switcher
  (`‹ Июль 2026 г. ›`) sits directly above the card — its own state, local
  calendar month boundaries, 44×44px hit areas, `aria-label`s, disabled
  future-month navigation, and a light direction-aware label animation that
  respects `prefers-reduced-motion`. The day/week/month/year/period tabs
  above the Home screen stay as before (they still filter the transaction
  list); only their own duplicate "‹ Month Year ›" row is hidden on Home now
  (unchanged on Analytics/Budgets), so it doesn't repeat the new card
  switcher. The Home screen background is now a light
  grouped `#F2F2F7` (`--home-bg` token, dark theme reuses `--bg2`). New pure
  calculation module `js/services/finance_card_service.js` (month bounds,
  totals, capital-at-month-end) with a Node unit test suite
  (`tests/finance_card_service.test.js`). The existing privacy toggle
  (`state.hideAmounts`) masks all of the card's money values via a new
  `#fcEye` button kept in sync with the existing `#capEye2` (Accounts
  screen). The existing period switcher, transaction
  list, Analytics and Budgets screens are unchanged.
- **Collapsing sticky header** on the Home screen. The top row (avatar,
  search, analytics) stays pinned; the period switcher and the month/year
  navigation live in a new `.subhead` block in normal flow, so they scroll
  away naturally without any scroll-driven animation. A hairline divider and
  a light translucent material appear on the pinned bar once scrolling starts
  (`--bg-blur` token, `.topbar.scrolled`).
- New header row: **Avatar → Search → Analytics**. The search capsule fills
  all free space, all three controls have a 44×44 pt minimum hit area.
- **Liquid Glass tab indicator** (`TASK_002`) in the bottom navigation: a
  single translucent glass capsule now glides behind the active tab's icon
  and label instead of a flat per-button fill. Position/size are computed
  from the active button's live geometry (not fixed coordinates), so it
  stays correct at 320–430px widths, after resize/orientation change and
  across themes. Movement uses the Web Animations API with a soft spring
  easing and a subtle direction-aware stretch; respects
  `prefers-reduced-motion` (instant, no animation). The central "Добавить"
  button is not a tab and never receives the indicator.

### Changed

- **Budgets screen — Apple-style redesign** (`TASK_022`): the whole
  "Бюджеты" screen (`#scrBudgets`) was reworked to match Home's,
  Analytics', Categories' and — most directly — Accounts' visual
  language (`TASK_020`), with the underlying calculation logic (month
  range, limit, spent, remaining, overspend, categories, create/edit/
  delete) left completely untouched. The "Осталось в бюджете" hero card
  now shares the exact same gradient and shadow as the "Общий капитал"
  card on the Accounts screen — literally, not a newly picked similar
  purple — via the same reusable `.capital` component plus a scoped
  `#scrBudgets .capital{...}` override identical in value to
  `#scrAccounts .capital{...}`; the card's own rules were trimmed down to
  just its internal structure (badge, big value, progress bar, spent/limit
  footer), all of which keep working exactly as before.

  Category cards (`.bud-card`) were restyled into plain white cards with
  `var(--fincard-shadow)` and no border, in the same language as
  `.acc-cat`/`.fincard`. The previous `.bud-card.over{border:2px solid
  rgba(239,68,68,.42)}` rule — a heavy red border wrapping the whole card
  on overspend — is gone entirely; the status stays legible through the
  already-existing red text (`.bc-rl.over`/`.bc-rv.over`) and the
  dynamically-colored progress fill (`.bc-fill`, driven by the unchanged
  `budgetColor()`), not through decorating the card itself. The empty
  state ("Бюджетов пока нет...") picked up the same white card treatment
  instead of sitting as bare text on the screen background — same emoji,
  same copy, no invented data. The "Добавить бюджет" button needed no
  change at all: it already shared the exact `.add-dashed` class used by
  "+ Счёт"/"+ Группа" on Accounts. The budget editor sheet, the shared
  period switcher and the month navigation row are outside this task's
  scope, same as the account editor was left alone in `TASK_020`. Service
  worker cache: `finance-v164` → `finance-v165`.

- **Profile is now its own screen; "Безопасность" moved there from the
  drawer** (`TASK_021`): the personal profile used to be a bottom modal
  sheet (`#profOverlay` → `.modal`) carrying ten rows that duplicated the
  navigation drawer almost item for item — notifications, goals, calendar,
  financial health, statistics, security, theme, export and "all
  settings". It is now a separate full-height screen in the same visual
  language as Home: light-gray `var(--home-bg)` background, an Apple-style
  back button (SVG chevron plus "Назад" in the system blue
  `var(--nav-blue)`) on the left of the navigation bar and a centered
  "Профиль" title.

  The screen holds only what belongs to the person using the app. A white
  rounded card (`var(--fincard-shadow)`, 22px radius) carries a large 96px
  round photo with a small camera button pinned to its corner, the
  editable name below it (placeholder "A-Lex") and, under a hairline inset
  divider, a "Сменить фото" row with a camera icon and a chevron. Both the
  camera button and the row open the same existing `#photoInput`, so the
  photo pipeline — `FileReader` → 256×256 center-cropped canvas → JPEG
  q=0.85 → `state.avatar` → `save()` + `renderHeader()` — is reused
  verbatim and not touched. Name handling (`state.profileName`, its live
  sync into the header avatar initial and the drawer card) is likewise
  unchanged.

  Below that sits a single "Защита" section with one item, "Безопасность",
  carrying the shield icon reused literally from the drawer entry and
  leading to the existing security screen (PIN, hide-amounts). That entry
  was *moved*, not duplicated: `#drSecurity` and its separator are gone
  from the drawer's "Приложение" group, and `openSecurity()` no longer
  closes the profile behind it — so closing the security screen returns
  the user exactly to the profile they came from. Everything else stays in
  the drawer and remains reachable there; the profile screen deliberately
  has no categories, goals, export, notifications, calendar, statistics,
  health, theme or "all settings". The corresponding handlers and the now
  unused `#profNotifBadge` branch in `renderHeader()` were removed with
  them, and a new `tests/profile_screen.test.js` (80 checks) asserts, among
  other things, that no reference to a removed element survives anywhere in
  `index.html` — a stale `$('#profGoals').onclick` would throw at startup
  and take the whole app down. Service worker cache: `finance-v163` →
  `finance-v164`.

- **Accounts screen — Apple-style redesign** (`TASK_020`): the whole
  "Счета" screen (`#scrAccounts`) was reworked to match Home's, Analytics'
  and Categories' visual language, with the underlying data model and
  business logic left untouched. The "Общий капитал" (total capital) card
  now uses the exact same gradient as the "Личный профиль A-Lex" card in
  the navigation drawer (`.drawer-head`, `TASK_017`:
  `linear-gradient(135deg,#a79cf7 0%,#8fb0f6 55%,#8fdde3 100%)`) through a
  scoped override (`#scrAccounts .capital{...}`) — the global `.capital`
  rule the Statistics screen's hero card also relies on was left
  untouched; the balance-visibility eye, sum and currency kept their
  existing behavior. The screen background is now the same light-gray
  `var(--home-bg)` as Home, and the capital-distribution panel picked up
  the same shadow/corner-radius as Home's `.fincard` plus roomier padding,
  through a scoped `#scrAccounts .panel{...}` override.

  Each account group ("Наличные"/"Карты"/"Крипто" and any custom group)
  is now its own white card — icon, name and account count on the left,
  total sum, a chevron and a "⋯" menu on the right — styled after Apple
  Wallet/iOS Settings grouped lists. Expanding a card reveals its accounts
  as list rows with inset dividers that start after the icon column
  (rather than full-bleed), instead of the previous nested card-in-card
  look, with a smooth CSS `max-height` expand/collapse transition (new
  `toggleAccGroup()`) instead of the previous full-list re-render on every
  toggle. The large "↕ Изменить порядок" button was replaced with a
  compact "Изменить" link next to the "Счета" section title, reusing the
  existing `.sec-head` component already used elsewhere on Home. The drag
  reordering itself (`setupAccountSort()`/`liftAccCard()`/
  `commitAccountOrder()`) was not touched algorithmically — only its CSS
  hooks were renamed (`.acc3` → `.acc-cat-row`); the functional
  `.grp-body` class the reorder commit logic depends on was intentionally
  kept as-is. While writing the new collapse toggle, the exact bug class
  found in `TASK_018` (calling `.find()` on a `NodeList` returned by the
  project's `$$()` helper, which doesn't wrap it in an array) was
  proactively avoided by using an attribute selector instead.

  The capital-distribution donut chart is unchanged; the list underneath
  it gained modern inset separators, right-aligned amounts/percentages,
  and a thin per-row progress bar (reusing the existing `.progress`/
  `.fill` component already used for goals/budgets) filled with the
  account's color to the width of its share of total capital. Category
  card icons are picked at render time by group name (for the three
  built-in groups) or from a small fixed color palette by index (for
  custom groups) — purely presentational, not persisted to
  `state.accountGroups`. The account editor, account detail graph,
  archive/restore flow, and account/group creation were not redesigned
  and their logic is unchanged.

- **Analytics screen — Apple-style redesign** (`TASK_019`): the whole
  composition of the Analytics screen (`#scrCharts`) was reworked to
  match Home's visual language, while every calculation, real data
  point, period selector and interaction stayed exactly as they were.
  The screen background is now the same light-gray `var(--home-bg)` as
  Home, and its cards picked up the same shadow/corner-radius as Home's
  `.fincard` through a scoped override (`#scrCharts .panel{...}`) — the
  global `.panel` rule other screens rely on (Budgets, Accounts, Health
  Score) was left untouched. The large purple "result" hero card at the
  top (month name, total, % vs. previous period, income/expense chips)
  is gone from the render entirely, not just hidden. The Expense/Income
  toggle was rebuilt on the same sliding "Liquid Glass" component Home's
  period switcher and the Categories screen use
  (`.periods`/`.periods-indicator`, new `moveAnaCatSegIndicator()`)
  instead of its own solid-fill segmented control. The donut chart with
  its category list, and the "Сравнение с прошлым периодом" (comparison
  to previous period) card, both moved up in the DOM to sit right under
  the toggle; the "Доходы и расходы" bar chart and the "Динамика
  капитала" capital chart keep their existing calculations and their
  order relative to each other, at the bottom. None of the rendering
  functions that do the actual math
  (`renderAnaBar`/`renderAnaPie`/`renderAnaCompare`/`renderCapChart`/
  `rangeBack`/`catChangeBadge`) changed — only where their containers
  sit in the page and how the cards are styled. The comparison card's
  existing zero-previous-period guard was left as-is (already safe,
  no `NaN`/`Infinity`); `AF.Services.Analytics.compare()`, a pure
  function with the same guard that had never been wired into the UI,
  was left untouched too and gained unit test coverage instead of
  replacing the proven inline logic.

- **Categories screen — Apple-style redesign** (`TASK_018`): the category
  manager (opened via drawer → "Категории" → "Управлять") now matches the
  Home screen's visual language end to end. The container background is
  now the same light-gray `var(--home-bg)` as Home, and category cards
  gained the same minimal shadow (`var(--fincard-shadow)`) and a larger
  corner radius used elsewhere for card lists. The Expense/Income toggle
  was rebuilt on the same sliding "Liquid Glass" component the Home
  period switcher uses (`.periods`/`.periods-indicator`, blue glass
  capsule) instead of its own solid-fill segmented control, so the app no
  longer has two visually different toggle styles for this kind of
  control. The drag handle icon changed from three plain bars to an SVG
  grip (2×3 dots) that scales up and darkens while held. Drag-to-reorder
  gained a short spring pop on pickup, a FLIP animation so sibling cards
  slide smoothly out of the way instead of jumping, and a second light
  haptic pulse on a successful drop (only when the order actually
  changed); the lifted card's shadow/scale treatment was softened (no
  more colored border). The close button already used the same shared
  component as every other overlay screen, so it needed no changes.
  Category data, ordering logic and subcategories are unchanged.

  While wiring up the smoother reorder, a pre-existing bug surfaced:
  `commitCatOrder()` called `.map()` on the result of the app's `$$()`
  helper, which returns a plain `NodeList` (no `.map()`) — so releasing a
  dragged card always threw, and category reordering had never actually
  worked. Fixed alongside the animation work, since a working drag is
  what this task asked for.

- **Navigation drawer — remove the capital card** (`TASK_017A`): a small
  corrective follow-up to `TASK_017`. The dark "total capital" card
  (balance + sparkline) that was deliberately kept during the drawer
  redesign is now removed from the drawer entirely, per a follow-up
  editorial call — its markup, the CSS scoped to `.drawer-cap` (the
  shared `.dc-l`/`.dc-v` classes used by the donut charts elsewhere are
  untouched) and the `renderDrawerCap()` function were deleted. The
  footer now sits directly under the last menu group, pulled up
  automatically by the existing `margin-top:auto` on the flex column —
  no manual spacing changes were needed. Nothing else about the drawer
  changed, and `totalCapital()` itself (still used by the Home screen's
  finance card and the Accounts screen) is untouched. Cache version
  bumped `finance-v159` → `finance-v160`.

- **Navigation drawer — premium redesign (Apple Wallet / Liquid Glass)**
  (`TASK_017`): the side menu opened from the avatar was visually reworked
  end to end — architecture, navigation and business logic are unchanged,
  only the CSS/markup/rendering of this one component. The header is now
  a wallet-style card (a soft lilac-to-blue gradient, 24px corners, a
  light glass effect) showing the avatar, name and "Personal profile"
  caption with a trailing chevron — the whole header is a single button
  that still opens the profile screen, as before. Menu rows are grouped
  into three white cards ("Planning", "Analytics", "App") with uppercase
  section titles instead of one long flat list. Every emoji icon was
  replaced with an SF-Symbols-style inline SVG in its own colour chip
  (11 icons total, reusing the same stroke-based style as the bottom nav
  icons). The notification badge got its own isolated CSS class so the
  shared badge style used by the Profile screen is untouched. Dividers
  are now a hairline `rgba(0,0,0,.06)`. While the drawer is open, the
  main screen and bottom nav behind it dim, blur (`blur(6px)`) and scale
  down slightly (`scale(.98)`) via a `body.drawer-open` class toggled in
  `openDrawer()`/`closeDrawer()` (and the Escape-key handler). Animations
  — drawer slide, header fade-in, staggered card entrance — are short and
  unobtrusive. The total-capital card (balance + sparkline) is kept as an
  existing feature, restyled to match. The footer was trimmed to just the
  app name and version — the "Released …" line is gone. Cache version
  bumped `finance-v158` → `finance-v159`. All 534 existing tests still
  pass unchanged, since no service or business logic was touched.

- **Transaction page — premium iOS redesign** (`TASK_014`): the full-screen
  add/edit transaction page introduced in `TASK_013` was reworked visually.
  Three design concepts were prototyped first (Apple Minimal / Apple Liquid
  Finance / Premium Banking); the chosen direction is a hybrid — the "Liquid
  Finance" frame (the Home screen's grey grouped background plus a barely-there
  cool glow at the top, glass used *locally* on the pinned header and footer
  only, and a sliding glass segment indicator reusing the same technique as the
  tab bar and period switcher) with "Apple Minimal" structure and typography
  (opaque cards, the amount in the normal text colour with only the `−`/`+`
  sign tinted). Structurally the sheet is no longer the scroll container: it is
  a flex column of a pinned header, a single scrolling body, and a pinned
  footer holding the primary button — which now respects the bottom safe area,
  is labelled and coloured per transaction type, and is disabled until an
  amount is entered. The solid red fill behind the active segment is gone. The
  grey bordered amount box is gone too, and the amount now shrinks to fit, so
  `−999 999 999,99 €` no longer gets cut off with an ellipsis. Fields are
  grouped into three cards (main / details / collapsed "Additional"), with
  separators drawn between the rows that are actually visible rather than
  adjacent in the DOM. The native `<select>` and `<input type="date">` controls
  were deliberately kept — they now sit as a transparent layer over each row,
  so the system pickers and every existing handler behave exactly as before,
  while the visible row shows a proper value ("Today"/"Yesterday"/"14 May"
  instead of `27/07/2026`) and the account's colour and balance. Deleting a
  transaction became a secondary text action instead of a full-width red button
  competing with Save. When the calculator keypad slides up, the footer slides
  away with it instead of being half-covered, and the keypad's accents moved
  from the app's purple to the page's own semantics. New screen-scoped `--tx-*`
  tokens were added for both themes; the global `--expense`/`--income`/
  `--accent` tokens and every other screen are untouched. The transaction
  model, `AF.Store`, `saveTx()`/`delTx()`, all money handling and the
  `TASK_013` history behaviour are unchanged. Cache version bumped
  `finance-v154` → `finance-v155`, then `finance-v155` → `finance-v156`
  in the follow-up that colours the whole amount by transaction type —
  `finance-v156` is the published version of this task. Verified by the
  user on a real iPhone and accepted as stable (safe area, opening the
  form, entering an amount, switching types, saving and general
  behaviour); no instrumented performance measurements were taken — see
  the task file.

- **Add transaction — fullscreen page instead of a two-step sheet**
  (`TASK_013`): tapping the central "+" button used to open a small bottom
  sheet asking you to pick Expense/Income/Transfer/Receipt before showing
  the actual form. That intermediate sheet is gone — "+" now opens the
  transaction form directly, full-screen, with Expense pre-selected.
  Switching between Income/Expense/Transfer happens inside the page via
  the existing segmented control, with no extra sheet and no page
  reload. The form itself (shared between adding and editing
  transactions) was restyled from a bottom sheet into the same
  full-screen page pattern already used elsewhere in the app (All
  Transactions, category manager, etc.) — opaque background, full
  height, safe-area padding, a proper header with a title and close
  button instead of a drag handle and a floating "×". The receipt-photo
  feature wasn't removed: it was already part of the expense/income
  form and stays there — only its separate entry in the old picker sheet
  is gone. The app had no browser-history handling at all before this;
  opening the page now pushes a history entry so the system back button,
  edge-swipe-back, and the in-app close button all close it the same
  way, through a single `popstate` handler, instead of the close button
  being the only thing that worked. Default type, per-type field
  visibility and the page title were extracted into a new pure module
  (`js/services/tx_form_service.js`, unit-tested) instead of being
  duplicated inline. Save/delete/category/account/currency logic is
  unchanged.
- **App icon** (`TASK_012`) regenerated in production quality from the
  approved design reference: JPEG source color-managed (Display P3 →
  sRGB), padded to a true square without cropping, and re-rendered at
  512×512, 192×192, 180×180 (`apple-touch-icon`) and 32×32 (`favicon`).
  Same composition/design as before — glossy white rounded-square card
  with the green upward-trend glyph — only sharpness, proportions and
  edge quality improved. `manifest.json` needed no changes (paths/sizes
  already matched); the service-worker cache version was bumped so
  installed PWAs pick up the new icon bytes.
- The three-line menu button was removed from the header. The avatar is now
  the single entry point to the side drawer (which still opens the profile
  from its header row). The JSON-export icon left the header — it stays
  available in the drawer and in Settings.
- The screen title and the "updated N min ago" subtitle were removed from the
  header (they were part of the old brand block).
- **Bottom navigation** redesigned as a light floating capsule: four tabs
  (Home · Analytics — Accounts · Budgets), monochrome stroke icons instead of
  emoji, muted grey when inactive, accent purple on a soft purple pill when
  active. The central add button is now a circle that overhangs the capsule by
  about half its height, with an "Добавить" caption inside the panel. Tab
  labels scale down on narrow screens so they never collide.
- Bottom safe-area handling for the floating navigation: content padding and
  the accounts FAB were raised accordingly.
- **Bottom navigation, follow-up pass** against the Ministry reference layout:
  taller capsule (`--navh` 64→76px, single token drives nav height, content
  padding and the accounts FAB together), wider side margins (12→16px), a
  visibly tinted active-tab pill (new `--nav-active-bg` token, ~15% purple
  instead of the near-invisible `--accent-soft`), and a larger central "+"
  button (54→60px) with a softer, larger shadow. Tab label sizing tightened
  (min font, letter-spacing, tab margins) so all five labels stay on one line
  without truncation from 320px up.
- **Bottom navigation, blue accent pass** matching the Ministry reference
  exactly: the central "+" button and the active-tab state (icon, label,
  pill) now use a dedicated blue (`--nav-blue`/`--nav-blue2`/`--nav-blue-soft`
  tokens, scoped to the bottom nav only — the rest of the app keeps the
  purple `--accent` brand color). The "+" glyph changed from a text character
  to a symmetric SVG cross so it sits perfectly centered in the circle at any
  size. Inactive tab icons/labels switched from light grey (`--muted2`) to
  `var(--text)` at font-weight 700 for a bolder, darker look in both themes.
- **Bottom navigation, "+" vertical position**: lowered the central button
  toward the "Добавить" caption to match the tighter cluster look of the
  Ministry reference (overhang above the capsule 29→15px, gap to the caption
  21→11px). The button still clears both neighboring tabs by 5px on every
  tested width.
- **Bottom navigation, capsule position**: lowered the whole floating panel
  closer to the bottom edge (offset above `env(safe-area-inset-bottom)`
  12→6px) — it was sitting too high above the screen edge on devices without
  a home-indicator safe area. Still fully respects the safe-area inset on
  notched iPhones; content clearance above the panel is unaffected (~50px on
  the longest scrolled list).
- **Bottom navigation, real-device fix**: the previous pass only reduced the
  *additional* offset (12→6px) but still added it on top of
  `env(safe-area-inset-bottom)`, which is ~34pt on notched iPhones — so on an
  actual device (as opposed to a desktop browser, where that inset is always
  0) the panel still floated ~40pt above the edge and looked too high, which
  is what testing on a real phone caught. Changed to
  `bottom:max(6px, env(safe-area-inset-bottom))` — the panel now sits flush
  with the safe-area boundary on notched phones (no extra stacked padding),
  while still keeping a 6px minimum breathing gap on devices/browsers that
  report no safe area at all.

### Planned / candidate items

- Unify the close-button component across sheets, modals and dialogs.
- Bottom navigation safe-area handling on notched iPhones (`min-height` +
  `height: calc(navh + safe-area-inset-bottom)`), verified on device.
- "What's New" screen (the `releaseNotes` / `openWhatsNew` hook is already reserved).
- Unused-CSS audit using coverage tooling.
- Extract the remaining single hardcoded color (`.dc-chg.neg`) into a design token.

---

## [1.0.0] — 2026-06 — Production Release

**A-Lex Finance 1.0.0 — Initial Public Release.**

This version represents the first stable public release of A-Lex Finance.

### Highlights

- Accounts
- Transactions
- Analytics
- Budgets
- Calendar
- Goals
- Financial Health
- Search
- Import & Export
- Backup & Restore
- Light & Dark Mode
- Offline PWA Support
- Apple-inspired User Interface

### Release information

- **Release name:** A-Lex Finance 1.0.0
- **Release date:** June 2026
- **Status:** Production Release

[Unreleased]: https://github.com/adar4026/finance/compare/v2.2.0...HEAD
[2.2.0]: https://github.com/adar4026/finance/compare/v2.1.2...v2.2.0
[2.1.2]: https://github.com/adar4026/finance/compare/v1.1.0...v2.1.2
[1.1.0]: https://github.com/adar4026/finance/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/adar4026/finance/releases/tag/v1.0.0
