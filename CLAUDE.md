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

There is no test suite. To verify a change, run `type-check` and `lint`, then try it in the playground
(`src/App.vue`).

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
- **Filter persistence** (`storeFiltersInLocalStorage`): each `apply*Filter` in `BDatatable` stores the exact object
  it emits under `<tableHeaderLocalStorageName>_filters`. On creation (before the host's `onMounted`) these are
  restored into the inputs and emitted once as `filters:restored`. Column visibility and order use the same name
  and its `_order` suffix. When you add a filter type, wire it into storing, restoring and reset as well.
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
