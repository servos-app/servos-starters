# SERVOS starter: Minimal

A website for a hotel or venue that sells through SERVOS.

- Editors build pages from modules in Sanity Studio.
- The booking pages and widgets live in this starter (`src/components/booking/`, `src/components/servos/`). `@servos/react` supplies the data, the booking state and the cart.
- Every address has a language: `/nb/...`, `/en/...`.

Stack: TanStack Start, React 19, Tailwind CSS 4, Sanity, `@servos/react`, Zustand.

## Start

You need Node 22.18 or later, a Sanity project, and a SERVOS publishable key (`store_pk_…`).

```bash
cp .env.example .env.local   # then fill it in
npm install
npm run dev                  # the site on http://localhost:3000
npm run studio               # Sanity Studio on http://localhost:3333
npm run sync                 # copies the SERVOS offerings into Sanity
npm run seed                 # optional: demo content (run `npx sanity login` first)
```

`npm run seed` makes 11 pages, a front page, navigation and settings in both languages. It also adds sample amenities, a quote and FAQ to the room documents, so run `npm run sync` first. For photos, point `SEED_PHOTOS_DIR` at a folder of jpg, png, webp or avif files:

```bash
SEED_PHOTOS_DIR=~/Pictures/hotel npm run seed
```

Without photos the pages show grey boxes. Photos you upload go into the Sanity dataset. A public dataset makes them public.

Until `.env.local` is complete, every page sends you to `/setup`. That page lists what is missing.

In Sanity, add `http://localhost:3000` and `http://localhost:3333` as CORS origins (sanity.io/manage → API).

## Where things are

```
src/
  config/       env.ts (public env), server-env.ts (server-only secrets), booking.ts (booking sections)
  i18n/         languages, UI text per language, language detection, hreflang helpers
  styles/       theme.css (the whole look), app.css (base styles, the mobile menu)
  routes/       pages. $locale/ holds every page that has a language
  modules/      one folder per page module: schema.ts, query.ts, component.tsx
  sanity/       documents, objects, Studio structure, queries, generated types, sync/ (the SERVOS sync)
  components/
    ui/         generic parts: Button, Section, Rows, Price, Accordion … (see /design)
    servos/     the booking widgets: search, date picker, booking panels, cart, their text and addresses
    site/       header, footer, menu, images, links, FAQ
    booking/    the booking pages: the /book overview, the lists and the detail pages
  stores/       Zustand stores for site UI state (the mobile menu)
scripts/        check-modules.ts, check-design.ts + design-rules.ts, seed.ts, sync-offerings.ts
```

State has three owners. The URL owns the language and the page. `@servos/react` owns the cart. `BookingProvider` (`src/components/servos/booking-provider.tsx`) owns the stay search and whether the cart is open. Zustand owns the site's own UI state.

## Design system

Open http://localhost:3000/design while `npm run dev` runs. It shows every colour, type role, spacing token, curve and part, with the line to import it. It reads the live tokens, so it always matches `theme.css`. A production build answers 404 there.

**Change the look** in `src/styles/theme.css`. It holds the font, colours, corner radius, spacing, type roles and motion curves. The booking widgets read the same tokens, so the booking pages and the cart change too.

The font is Lateral, the SERVOS font. Check that its licence covers the customer's site, or set another font in `theme.css`.

**Type roles, not sizes.** `text-display`, `text-title`, `text-heading`, `text-subtitle`, `text-body`, `text-small`, `text-micro`. Change a role in `theme.css` and every text of that kind changes.

**Headings are trimmed.** The four heading roles use `text-box` to trim their box to the top of the capitals and the baseline. `mt-4` under a photo is then 16px to the letters, and a heading's top lines up with the photo or line next to it. Use `text-trim` for a one-line label that sits on a heading. Browsers without `text-box` show a little more space, nothing breaks.

**Columns measure themselves.** Use `split` for two equal columns. A part inside a column (`Rows`, `ScrollRow`, the hero text) measures its own width with a container query (`@container`, then `@md:`, `@xl:` …), so it does not split into narrow columns next to a photo. Big headings in a `split` or `fit-column` stay small enough that a twelve-letter word fits on one line.

**Words never break.** `text-display` and `text-title` keep every word on one line, in any language. `<FitHeadings />` (in `__root.tsx`) measures each of these headings. If its longest word does not fit ("Arrangementer" on a phone, a long event name from SERVOS), it makes that one heading smaller until the word fits. It may go under the role's minimum size. Before the script runs, the word breaks rather than widening the page.

**Parts.** `src/components/ui/` holds the generic parts, in the shadcn style: the code is yours to change. They take their text as props, so they work in any language.

| Part                                              | Use it for                                                     |
| ------------------------------------------------- | -------------------------------------------------------------- |
| `Button`, `ButtonLink`                            | Every button and button-styled link. One size. Pick a variant  |
| `Section`                                         | A page block. `tone="band"` or `tone="dark"` for grey or black |
| `SectionHeading`                                  | A section title with an action on the right                    |
| `Rows`, `Row`                                     | Lined facts and lists                                          |
| `ChoiceCard`                                      | One row in a list of choices: rooms, times, extras             |
| `Price`                                           | An amount with "From" and "per night"                          |
| `Accordion`                                       | Questions and answers                                          |
| `Badge`                                           | "Sold out", or a count on a button                             |
| `MediaFrame`, `FadeImage`                         | The frame behind a photo, and a photo that fades in            |
| `ScrollRow`                                       | Cards that scroll sideways                                     |
| `FieldButton`, `Stepper`, `Calendar`              | Booking fields                                                 |
| `Popover`, `Sheet`, `Drawer`, `Alert`, `Skeleton` | Panels and states                                              |

**The rules are checked.** `npm run check` fails, with the file and line, on:

- a raw text size (`text-lg`), bold, a raw colour (`bg-zinc-100`), a shadow or `transition-all`
- a height, padding, text role or `uppercase` on a `Button`
- the lints from the Tailwind editor extension: a class with a shorter, supported form (`h-[2.625rem]` → `h-10.5`), classes that one class can replace, and two classes that set the same CSS
- an import that goes the wrong way between folders (see `AGENTS.md`)

`npm run fix` rewrites the classes that have a shorter form, applies the lint fixes and formats the code with Prettier. Prettier also sorts the imports and the Tailwind classes.

## Code quality

`npm run check` is the gate. It runs on every push and pull request (`.github/workflows/check.yml`) and needs no secrets.

| Check        | Tool                          | What it catches                                                            |
| ------------ | ----------------------------- | -------------------------------------------------------------------------- |
| Types        | TypeScript, strict            | Type errors, unused names, missing `import type`                           |
| Lint         | oxlint, with type information | React hooks, accessibility, unsafe casts, floating promises, import cycles |
| Design rules | `scripts/design-rules.ts`     | The design-system rules above                                              |
| Modules      | `scripts/check-modules.ts`    | A page module that misses a part                                           |
| Tests        | Vitest                        | The offerings sync, links, language detection, the design rules            |
| Format       | Prettier                      | Formatting, import order, Tailwind class order                             |

Tests sit next to the file they test, as `<name>.test.ts`. They run in Node, so test plain functions. `npm run test:watch` reruns them on save.

A lint rule may be skipped on one line only, with the reason after `--`:

```ts
// oxlint-disable-next-line eslint/no-await-in-loop -- one batch at a time, in order
```

The editor settings in `.vscode/` format on save, fix lint problems on save and give Tailwind completions inside `cn()` and `cva()`. VS Code offers the extensions when you open the folder.

## Page modules

| Module         | What it shows                                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero           | Small label, big heading, text, buttons and a photo that opens to full width on scroll. Set "Background" to dark for a black hero under the header. |
| Text           | A heading and text in two columns                                                                                                                   |
| Image and text | A photo and a text column that sticks while the photo scrolls                                                                                       |
| Facts          | Short facts side by side in a grey band. Right after a hero it joins the hero.                                                                      |
| Banner         | A full-width photo with a heading and a button                                                                                                      |
| Image          | One wide photo                                                                                                                                      |
| Gallery        | A row of photos that scrolls sideways                                                                                                               |
| Offerings      | A row of SERVOS offerings from one section                                                                                                          |
| Questions      | The heading on the left, the questions in one list on the right                                                                                     |
| Stay search    | Dates and guests, then the room list                                                                                                                |
| Booking        | A SERVOS booking panel for one offering                                                                                                             |

Modules with a "Background" field can sit on black.

## Add a page module

1. Make a folder in `src/modules/`, for example `quote/`, with `schema.ts`, `query.ts` and `component.tsx`. Copy the `text` module as a start.
2. Name the schema type `module.` + the folder name in camelCase: `module.quote`.
3. Add the schema to `src/modules/studio.ts`.
4. Add the query line and the component to `src/modules/index.tsx`.
5. Run `npm run check`. It regenerates the types and fails if a step is missing.

## Add a language

1. Add the language to `src/i18n/config.ts`.
2. Add `src/i18n/messages/<code>.ts` and register it in `src/i18n/messages/index.ts`.
3. Restart Studio. It shows a front page, navigation and pages for the new language.

The SERVOS API sends offering names in one language. The booking widgets' own text (`src/components/servos/strings/`) exists in `en` and `nb`. Set `servos` in `config.ts` to the closest one, or add the language there.

## Offerings sync

Every SERVOS offering gets one `offering` document per language in Sanity. Editors add the intro, amenities, photos, quote, FAQ and modules there. The site still reads names, prices and availability from SERVOS. An empty field falls back to SERVOS.

SERVOS sends no catalog webhooks, so the sync pulls. It runs in four places:

- When Studio opens, as the logged-in editor. At most once every 10 minutes per browser tab.
- From the "Sync from SERVOS now" menu on Offerings in Studio.
- With `npm run sync`.
- From `/api/sync-offerings`, for a timer. Call it every 15 minutes:

```bash
curl -X POST -H "Authorization: Bearer $SYNC_SECRET" https://example.com/api/sync-offerings
```

The route needs `SYNC_SECRET` and `SANITY_WRITE_TOKEN` (a Sanity token with Editor rights) on the server. Without them it answers 503. A wrong secret gets 401.

The sync writes `language` and `servos.*` and nothing else. It never deletes. An offering that leaves SERVOS gets `servos.active = false` and moves to "Removed from SERVOS" in Studio. If it comes back, the sync marks it active again and the editorial content is still there.

Document ids are `offering-<section>-<SERVOS id>-<language>`. The site reads one with `OFFERING_QUERY` from `src/sanity/queries.ts`.

## SERVOS booking

`@servos/react` from npm is the core: the API client, the data and booking hooks and the cart. It has no text, styles or routes. Update it with `npm update @servos/react`.

`src/components/servos/` holds the booking widgets built on it, with their text (`strings/`), their addresses (`routes.ts`) and `BookingProvider`. Edit them as you need. The pages in `src/components/booking/` put them together.

## Scripts

| Script                  | What it does                                            |
| ----------------------- | ------------------------------------------------------- |
| `npm run dev`           | The site in development                                 |
| `npm run studio`        | Sanity Studio in development                            |
| `npm run build`         | Production build into `dist/`                           |
| `npm run start`         | Serves the production build                             |
| `npm run check`         | Every check in "Code quality". Run it before you finish |
| `npm run fix`           | Shorter Tailwind classes, lint fixes, formatting        |
| `npm run lint`          | oxlint, with type information                           |
| `npm test`              | The unit tests (Vitest)                                 |
| `npm run test:watch`    | The unit tests, again on each save                      |
| `npm run format`        | Formats the code with Prettier                          |
| `npm run seed`          | Demo content in the Sanity dataset                      |
| `npm run sync`          | Syncs the SERVOS offerings into Sanity                  |
| `npm run studio:deploy` | Deploys Studio to sanity.studio                         |

## Deploy

`npm run build`, then `npm run start` on any Node 22 host. Set the `PUBLIC_` variables before the build: Vite puts them into the code at build time. `SYNC_SECRET` and `SANITY_WRITE_TOKEN` are read when the server runs, so set them on the host, not in the build.
