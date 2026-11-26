import { createFileRoute, Outlet } from "@tanstack/react-router"

/**
 * Every SERVOS booking page: `/<locale>/book/…`.
 * The pages in `src/components/booking/` draw their own layout and section menu.
 */
export const Route = createFileRoute("/$locale/book")({
  component: Outlet,
})
