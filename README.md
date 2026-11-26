# SERVOS starters

Website starters for SERVOS customers. Each starter is a full site: TanStack Start, Sanity Studio, Tailwind CSS and the SERVOS booking kit.

| Starter                     | What it is                                                                       |
| --------------------------- | -------------------------------------------------------------------------------- |
| [minimal](starters/minimal) | A hotel or venue site. Pages from Sanity modules, SERVOS booking, two languages. |

## Work on a starter

```bash
npm install
npm run dev:minimal       # the site
npm run studio:minimal    # Sanity Studio
npm run check             # every starter: structure, types, lint, tests, design rules, format
```

Each starter has a README with its setup.

## Rules

- A starter is self-contained. `create-servos-app` will copy one folder out, so a starter installs everything from npm.
- Code that three starters share moves to a shadcn registry item, not to a shared package.
- `npm run check` fails when a starter breaks these rules. CI runs it, and a build of each starter, on every push and pull request (`.github/workflows/check.yml`).
