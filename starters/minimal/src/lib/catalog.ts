import type { ServosClient } from "@servos/react/server"

import type { BookingSection } from "../config/booking"

export interface CatalogEntry {
  id: string
  name: string
  description?: string
  image?: string
}

/**
 * Every offering in one booking section, in one shape.
 * Studio uses it for the offering picker, the site for the sitemap.
 */
export async function listOfferings(client: ServosClient, section: BookingSection): Promise<CatalogEntry[]> {
  const records = await {
    stays: () => client.accommodations(),
    experiences: () => client.services(),
    events: () => client.events(),
    passes: () => client.passes(),
    packages: () => client.packages(),
  }[section]()

  return records.map((record) => ({ id: record.public_id, name: record.name }))
}

/** One offering, for page titles, share cards and structured data. */
export async function getOffering(client: ServosClient, section: BookingSection, id: string): Promise<CatalogEntry> {
  const record = await {
    stays: () => client.accommodation(id),
    experiences: () => client.service(id),
    events: () => client.event(id),
    passes: () => client.pass(id),
    packages: () => client.package(id),
  }[section]()

  const media = "medias" in record ? record.medias?.[0] : undefined
  return {
    id: record.public_id,
    name: record.name,
    description: ("description" in record ? record.description : undefined) ?? undefined,
    image: media?.display_url,
  }
}
