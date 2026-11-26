# Rules for coding agents

- Each folder in `starters/` is a complete website. `create-servos-app` will copy one folder out on its own.
- A starter must not import from another starter or from `packages/`. No `workspace:` or `file:` dependencies.
- When the same code exists in three starters, move it to a shadcn registry item. Do not share it through the monorepo.
- Work inside one starter at a time. Follow that starter's AGENTS.md.
- Run `npm run check` at the root before you finish.
