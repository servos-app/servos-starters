# Rules for coding agents

Read README.md first. It explains the folders and the common changes.

## Before you finish

Run `npm run check`. It must pass. It runs Sanity typegen, the module check, the design check, oxlint (with type information), TypeScript, the Vitest tests and Prettier.

`npm run fix` rewrites classes to Tailwind's shorter form, applies lint fixes and formats the code (imports and Tailwind classes are sorted). Run it, then `npm run check` again.

## Principles

This starter is what developers copy. Hold every change to that bar.

- **Types.** `tsconfig.json` is strict, with no unused names and `verbatimModuleSyntax` (`import type` for types). No `any`, no `as` casts to silence an error, no `@ts-ignore`; oxlint fails on unsafe casts. For untyped values (Sanity's `parent`, preview values, loader data) check the shape with `typeof` and `in`, or narrow by a field. Type props with `ComponentProps<"tag">` plus your own fields, and variants with `cva` and `VariantProps`.
- **Lint skips need a reason.** `// oxlint-disable-next-line <rule> -- <why>`, on one line only. `--report-unused-disable-directives` fails on a skip that no longer does anything.
- **Tests.** A change to logic (the sync, links, language detection, the design rules, any pure function) comes with a test next to the file: `<name>.test.ts`. Tests run in Node; keep logic out of components so it can be tested.
- **One home for each thing.** Generic parts live in `src/components/ui`. Before you write a class list for a band, a heading row, a price, a list of facts, a badge or a photo frame, use the part that already does it. If no part fits and two places need it, add a part to `ui/` and show it on `/design`.
- **Small, named parts.** One component per job, named exports, kebab-case file names. Each exported component gets a short comment that says what it is for.
- **Text comes in as props.** A `ui/` part has no UI text and does not read the language. The caller passes labels.
- **Fix the cause.** Do not hide a problem with `!important`, a magic number or a `check-design-ignore`. An ignore needs a reason in the comment.
- **Delete dead code.** Remove unused variants, props and files in the same change.

## Folders and imports

Each folder may import only from the folders before it. `npm run check` fails on a wrong import.

```
components/ui       generic parts: Button, Section, Rows, Price … Only lib/utils.
components/servos   the booking widgets on @servos/react. Only ui, components/servos and lib/utils.
components/site     header, footer, links, images, FAQ. Not booking, modules or routes.
modules             page modules for Sanity pages. Not booking or routes.
components/booking  the booking pages. Not routes.
routes              load data and render pages.
```

## Rules

- Read environment variables only in `src/config/env.ts` and `src/config/server-env.ts`. Everything in `env.ts` is public (`PUBLIC_` prefix) and reaches the browser. Never put a secret there. Secrets go in `server-env.ts`, without the prefix, and only server route handlers import it.
- The SERVOS sync (`src/sanity/sync/offerings.ts`) owns the `offering` documents. It runs when Studio opens, with `npm run sync`, and from `/api/sync-offerings` on a timer every 15 minutes. It writes `language` and `servos.*` only and never deletes. Editorial content goes on `offering`; names, prices and availability stay in SERVOS.
- Studio loads these files too: `src/sanity/**`, `src/modules/*/schema.ts`, `src/modules/studio.ts`, `src/config/*`, `src/i18n/config.ts`, `src/lib/catalog.ts`, `src/lib/servos-client.ts`. Use relative imports in them, not `@/`.
- The site must not import Studio code. Schemas go in `src/modules/studio.ts`, never in `src/modules/index.tsx`.
- Write GROQ with `defineQuery` in `src/sanity/queries.ts`, or as a module's `query.ts`. Run `npm run typegen` after a schema or query change. Do not edit `src/sanity/types.ts` or `src/routeTree.gen.ts`.
- Data, booking state and the cart come from `@servos/react`. It has no text, routes or UI state: the widgets' text goes in `src/components/servos/strings/`, their addresses in `routes.ts`, and the open cart and shared stay search in `BookingProvider`.
- Booking pages live in `src/components/booking/` and are built from the widgets in `src/components/servos/`. Put page layout in `booking/`, not in the widgets.
- Every page with a language lives under `src/routes/$locale/`. Give each route a `head()` that calls `seoHead()` from `src/lib/seo.ts`.
- UI text goes in `src/i18n/messages/`. Add the key to `en.ts` first; the other languages must match it.

## Design

The look follows one design system, defined in `src/styles/theme.css`. Every component follows it, the booking widgets included. Open `/design` in development to see every token and part, with its import line.

`npm run check` enforces the rules below that a machine can see: raw text sizes, bold, raw colours, shadows, `transition-all`, sizes on buttons, Tailwind's own lints and the folder imports. Each problem prints as `file:line:column`.

- **Use the parts.** `Section` (`tone`, `space`) for page blocks and bands, `SectionHeading` for a title with an action, `Rows`/`Row` for lined facts and lists, `Price` for amounts, `Badge`, `MediaFrame`/`FadeImage` for photos, `ButtonLink` for a link that looks like a button.
- **Type roles, never raw sizes.** `text-display` (page heading, caps), `text-title` (section heading, caps), `text-heading` (big words, not caps), `text-subtitle` (card titles and step headings, caps), `text-body` (running text), `text-small` (buttons, fields, card text, navigation, captions), `text-micro` (labels above fields and titles). Do not use `text-xs`…`text-4xl`.
- **One weight.** Everything is weight 400. No `font-medium`, `font-semibold` or `font-bold`. Hierarchy comes from size and capitals.
- **Colour tokens only.** `bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-secondary`. Grey bands and black sections are `<Section tone="band">` and `<Section tone="dark">`. No other colours. `black` and `white` only on photos: the shade under text on a photo, and the `light` button.
- **Square corners.** No `rounded-*` except `rounded-full` for dots, avatars and round icon buttons, and `rounded-button` (pills).
- **No shadows, no card boxes.** A card is a photo with text under it, on the page background. Group things with space and 1px lines (`border-t`, `divide-y`), not with filled boxes.
- **Buttons** come from `@/components/ui/button`. The booking widgets import it from there too. `outline` is the normal button. `default` (filled) is for the one main action in a booking step. `link` is underlined text. Every text button has one height and sentence case. Do not pass a size to a text button, and do not add height, padding, text size or `uppercase` classes. Round icon buttons use `icon`, or `icon-sm` for steppers and close buttons in panels.
- **Fields** are a `text-micro` label above a value, with a 1px line under it (`border-b border-input`). No boxes around fields.
- **Photos** are square-cornered and fill their frame (`object-cover`). Rooms use 4:3, portrait cards 4:5.
- **Spacing.** Page edge `px-gutter` (inside `container`), between columns and cards `gap-grid`. Sections are far apart; rows inside a section are close.
- **Header over dark areas.** `<Section tone="dark">` marks itself. Mark any other black area with `data-header-tone="dark"`, and the header turns see-through with white text. Mark a photo inside it with `data-header-tone="light"`, so the header turns solid over the photo. The nearest marker wins.
- **Two columns.** Use `split` for two equal columns (`container split gap-y-8`). It sets the column gap; add only the row gap. Keep the heading, text and buttons together in one block, and make it `md:sticky-below-header` (with `items-start` on the grid). Do not push them apart with `justify-between`. The FAQ, "Image and text" and the offering lists work this way.
- **Parts measure their own width.** A part that can sit in a column (lists, card rows, fields) uses a container query: `@container` on the part, `@md:`, `@xl:` … inside it. Use `md:`, `lg:` only for page layout (the header, the page grid, `split`) and for phone patterns such as the search drawer.
- **Big headings fit their column.** `text-display` and `text-title` stay at or under `--fit`, which `split` and `fit-column` set, so a twelve-letter word fits on one line. Put a big heading in a `split` column or a `fit-column`. For a longer word, `<FitHeadings />` (rendered once in `__root.tsx`) sets `--fit-word` on that heading, so the word still fits. Do not add `wrap-break-word`, `hyphens` or a smaller size to fix a long word: the roles handle it.
- **Trimmed headings.** The heading roles trim their box to the capitals and the baseline (`text-box`). Set spacing for what you see: `mt-4` is 16px to the letters. Use `text-trim` on a one-line label above a heading or value. Do not trim running text, and do not put `overflow-hidden` or `truncate` on a trimmed heading: it cuts accents (Å) and descenders.
- **Lists of choices** (rooms, times, tickets) are `ChoiceCard` rows split by 1px lines, not boxes. The selected row gets a filled dot and `bg-secondary`, not a coloured border. `tone-band` makes `bg-secondary` one step darker, so the selection shows on a grey band too.

## Motion

- Use the curves in `theme.css`: `ease-out` for enter, exit and press; `ease-in-out` for movement on screen; `ease-drawer` for drawers.
- Transition named properties only. Never `transition-all`.
- Pressable things get `active:scale-[0.97]`.
- Exits are faster than entries.
- Reduced motion: keep a fade, drop the movement.
- Do not animate things people do many times a day, or actions from the keyboard.
- Never animate from `scale(0)`. Start at 0.95 or more, with opacity.
