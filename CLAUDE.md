# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`b-datatable` is a Vue 3 component library (`BTable`, `BDatatable`) built with Vite. Consumers install it straight
from GitHub (`npm install git+https://github.com/brwa-ata/b-datatable.git`), **not** from npm. That means the
built `dist/` folder is committed and is what consumers actually get.

## Commands

```sh
npm run dev          # playground (src/main.js -> src/App.vue) with hot reload
npm run build:lib    # library build into dist/ (vite --mode lib, CSS injected into the JS)
npm run lint         # eslint --fix
npm run type-check   # vue-tsc --noEmit
npm run format       # prettier on src/
```

There is no test suite. To verify a change, run `type-check` and `lint`, then try it in the playground:
`src/App.vue` talks to a real backend (token in `.env.local`); `/?demo=local` (`src/demo/LocalDemo.vue`)
uses generated rows and needs no backend.

Release flow (from README): bump only the PATCH version in `package.json`, run `npm run build:lib`, then commit
`dist/` together with the source. A source change without a rebuilt `dist/` never reaches consumers.

## Architecture

- **`src/index.js`** is the library entry. It exports `BTable` and `BDatatable` plus the i18n helpers. Its default
  export is a plugin whose `install(app, { locale, dir, messages })` provides app-wide locale defaults.
- **`BTable.vue`** is the low-level table. It handles rendering, virtual scroll, local sort and search, row
  select and expand, and `rowClass`. It exposes a `#headers` slot and `item.<key>` cell slots.
- **`BDatatable.vue`** wraps `BTable`. It adds the toolbar (reset, search, print, Excel export, column
  toggle/reorder), pagination, the filter row (rendered through BTable's `#headers` slot) and localStorage
  persistence. It forwards `bodySlots` as `item.<key>` slots. It never fetches data: the host passes `apiData`
  (`{ results, count, next, previous, footer }`) and reacts to emitted events.
- **Filters** are chosen per header by `filterType` (`text | number | list | id | date`), in two families:
  - `components/filter/*` is server-side. These components emit objects whose query keys use Django-style lookup
    suffixes (`__istartswith`, `__icontains`, `__gte`, `__in`, …). `BDatatable` re-emits them as
    `update:<type>-filter` for the host to turn into query params. `id` uses the bare column with no suffix.
    `date` relies on the optional peer dependency `b-date-input`, which is kept external in the lib build.
  - `components/filterLocal/*` and `localFilter.ts` are client-side, used when `localFilter` is set. Each active
    filter is compiled to a predicate once, and `tableItems` filters `apiData.results` in memory.
- **Filter state**: `storedFilters` (backend filters, keyed by `header.column`, each the exact object last emitted)
  and `localFilters` (keyed by `header.key`) in `BDatatable` are the source of truth. Filter inputs only take
  `initial*` props and are keyed by `filterEpoch`: to change filters from outside an input (clear filters, saved views,
  reset, URL) update the state and bump `filterEpoch` so the inputs remount. Bulk changes go through
  `emitFiltersChange`, which emits `update:filters` or, if the host has no listener, replays per-filter events.
  When you add a filter type, wire it into the state, the filtered-columns badge (`filteredKeys`), sanitizing, restoring and reset.
- **Persistence**: everything is stored under `tableHeaderLocalStorageName` plus a suffix (`''` hidden columns,
  `_hidden_defaults`, `_order`, `_widths`, `_filters`, `_views`). `filters:restored` is emitted from setup (before the
  host's `onMounted`). With `syncFiltersWithUrl` the URL param overrides localStorage on load.
- **BTable helpers for custom header rows**: pinned columns, widths and sort/keyboard attributes are computed in
  `BTable` and handed to `BDatatable`'s `#headers` / `#footer` slots as `getHeaderAttrs` / `getCellAttrs` /
  `getLeadAttrs`. Any new cell `BDatatable` renders in those rows must bind them, or pinning breaks. Styles that
  apply to such cells live in BTable's non-scoped `<style>` block. Column order for anything drawn beside the
  table comes from `pinOrder` (`components/columns.ts`).
- **i18n** (`src/i18n.ts`) has no dependencies on purpose. It supports `en`, `ckb` and `ar`, and `ckb`/`ar` make the
  table RTL. It resolves values in this order: component props, then the parent b-datatable component (via
  provide/inject: `provideLocale` in `BTable`/`BDatatable`, `useLocale` in filters), then the plugin options,
  then English. A new UI string needs a key in all three message tables.
- **Types**: public prop and event types live in `src/types/index.ts`. `BDatatable` uses `defineProps<BDatatableProps>()`,
  while `BTable` uses runtime props. Keep the prop tables in the README in sync when props change.

## Conventions

- Prettier: no semicolons, single quotes, 120 columns, one attribute per line in templates.
- CSS uses BEM-style prefixes (`b-dt__…` in BDatatable, `b__…` in BTable, short prefixes such as `tf__` in filters).
  Global styles are in `src/assets/style.scss`, and themes are `light`/`dark` via the `theme` prop.
- Commit messages are short, lowercase and imperative (e.g. "add id filter type for exact match on the bare column").
