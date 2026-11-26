import { createFileRoute } from "@tanstack/react-router"

import { env } from "@/config/env"

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(
          ["User-agent: *", "Allow: /", "Disallow: /setup", "", `Sitemap: ${env.siteUrl}/sitemap.xml`, ""].join("\n"),
          { headers: { "Content-Type": "text/plain; charset=utf-8" } },
        ),
    },
  },
})
