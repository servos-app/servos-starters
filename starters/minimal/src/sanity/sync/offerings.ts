/**
 * Pulls the SERVOS catalog into Sanity: one `offering` document per offering and language,
 * plus the translation metadata that links the languages together.
 *
 * SERVOS sends no catalog webhooks, so something has to call this:
 * Studio when it opens, `npm run sync`, or `/api/sync-offerings` from a timer.
 *
 * The sync owns `language` and `servos.*` only. It never touches editorial fields and never
 * deletes: an offering that disappears from SERVOS gets `servos.active = false`.
 *
 * Plain TypeScript with relative imports: Studio (browser), `sanity exec` (Node)
 * and the server route all import it.
 */
import type { Mutation, SanityClient } from "@sanity/client"

import { bookingSections, type BookingSection } from "../../config/booking"
import { listOfferings, type CatalogEntry } from "../../lib/catalog"
import type { ServosClient } from "../../lib/servos/client"

export interface SyncOptions {
  /** A Sanity client that can write: the Studio user's, the CLI user's or one with a token. */
  sanity: SanityClient
  servos: ServosClient
  /** Language codes, for example `languages.map((language) => language.code)`. */
  languages: readonly string[]
  /** Defaults to every section in `src/config/booking.ts`. */
  sections?: readonly BookingSection[]
}

export interface SyncSummary {
  /** Documents created (one per offering and language). */
  created: number
  /** Documents whose SERVOS name or status changed. A draft and its published copy count once. */
  updated: number
  /** Documents whose offering is gone from SERVOS. They stay, marked `servos.active = false`. */
  deactivated: number
  /** Active offering documents after the sync: SERVOS offerings × languages. */
  total: number
  /** Translation metadata documents created or repaired. */
  translations: number
  /** Sections SERVOS could not list. Their documents were left as they were. */
  failedSections: { section: BookingSection; message: string }[]
}

/** What the sync stores in `servos`. Every field is owned by the sync. */
export interface ServosLink {
  section: string
  id: string
  name: string
  active: boolean
  syncedAt?: string
}

interface ExistingDocument {
  _id: string
  language?: string
  servos?: Partial<ServosLink>
}

interface TranslationValue {
  _key: string
  _type: "internationalizedArrayReferenceValue"
  language: string
  value: { _type: "reference"; _ref: string; _weak: true }
}

interface ExistingMetadata {
  _id: string
  schemaTypes?: string[]
  translations?: ({ language?: string; value?: { _ref?: string } } & Record<string, unknown>)[]
}

/** Sanity commits at most this many mutations at once. */
const BATCH_SIZE = 100
const TAG = "servos-offerings-sync"

/** Ids must not contain a dot: dotted ids are private in a public dataset. */
function idPart(value: string) {
  return value.replace(/[^A-Za-z0-9_-]/g, "_")
}

/** `offering-stays-<servos id>-nb` */
export function offeringDocumentId(section: string, servosId: string, language: string) {
  return `offering-${idPart(section)}-${idPart(servosId)}-${idPart(language)}`
}

/** `translation-offering-stays-<servos id>` */
export function offeringMetadataId(section: string, servosId: string) {
  return `translation-offering-${idPart(section)}-${idPart(servosId)}`
}

function offeringKey(section: string | undefined, id: string | undefined) {
  return `${section ?? ""}\u0000${id ?? ""}`
}

function sameLink(current: Partial<ServosLink> | undefined, next: Omit<ServosLink, "syncedAt">) {
  return (
    current?.section === next.section &&
    current.id === next.id &&
    current.name === next.name &&
    current.active === next.active
  )
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

export async function syncOfferings({
  sanity,
  servos,
  languages,
  sections = bookingSections,
}: SyncOptions): Promise<SyncSummary> {
  const syncedAt = new Date().toISOString()
  const summary: SyncSummary = {
    created: 0,
    updated: 0,
    deactivated: 0,
    total: 0,
    translations: 0,
    failedSections: [],
  }

  // 1. The catalog. A section that fails is skipped, so a SERVOS hiccup never deactivates it.
  const listed = await Promise.all(
    sections.map(async (section) => {
      try {
        return { section, entries: await listOfferings(servos, section) }
      } catch (error) {
        summary.failedSections.push({ section, message: errorMessage(error) })
        return { section, entries: null }
      }
    }),
  )
  const catalog = listed.filter(
    (result): result is { section: BookingSection; entries: CatalogEntry[] } => result.entries !== null,
  )
  if (catalog.length === 0 && sections.length > 0) {
    throw new Error(
      `Could not list any SERVOS section: ${summary.failedSections.map((failure) => `${failure.section}: ${failure.message}`).join("; ")}`,
    )
  }

  // 2. What Sanity has: published documents and drafts. Release versions are left alone.
  const metadataIds = catalog.flatMap(({ section, entries }) =>
    entries.map((entry) => offeringMetadataId(section, entry.id)),
  )
  const [documents, metadata] = await Promise.all([
    sanity.fetch<ExistingDocument[]>(
      `*[_type == "offering"]{ _id, language, servos }`,
      {},
      { perspective: "raw", useCdn: false, tag: TAG },
    ),
    sanity.fetch<ExistingMetadata[]>(
      `*[_type == "translation.metadata" && _id in $ids]{ _id, schemaTypes, translations }`,
      { ids: metadataIds },
      { perspective: "raw", useCdn: false, tag: TAG },
    ),
  ])

  /** Published id → the published document and its draft, whichever exist. */
  const variants = new Map<string, ExistingDocument[]>()
  for (const document of documents) {
    if (document._id.startsWith("versions.")) continue
    const id = document._id.replace(/^drafts\./, "")
    variants.set(id, [...(variants.get(id) ?? []), document])
  }
  const metadataById = new Map(metadata.map((entry) => [entry._id, entry]))

  const mutations: Mutation[] = []
  const live = new Set<string>()

  // 3. Create what is missing, update what changed.
  for (const { section, entries } of catalog) {
    for (const entry of entries) {
      live.add(offeringKey(section, entry.id))
      const link = { section, id: entry.id, name: entry.name, active: true }

      for (const language of languages) {
        const id = offeringDocumentId(section, entry.id, language)
        const existing = variants.get(id)
        summary.total++

        if (!existing) {
          mutations.push({
            createIfNotExists: { _id: id, _type: "offering", language, servos: { ...link, syncedAt } },
          })
          summary.created++
          continue
        }

        // Patch only documents that exist: a patch on a missing id fails the whole transaction.
        const stale = existing.filter((document) => !sameLink(document.servos, link))
        for (const document of stale) {
          mutations.push({ patch: { id: document._id, set: { servos: { ...link, syncedAt } } } })
        }
        if (stale.length > 0) summary.updated++
      }

      mutations.push(...translationMutations(section, entry.id, languages, metadataById, summary))
    }
  }

  // 4. Gone from SERVOS: mark inactive, never delete. Only sections that listed fine count.
  const listedSections = new Set<string>(catalog.map(({ section }) => section))
  for (const group of variants.values()) {
    const gone = group.filter(
      (document) =>
        document.servos?.section !== undefined &&
        listedSections.has(document.servos.section) &&
        !live.has(offeringKey(document.servos.section, document.servos.id)) &&
        document.servos.active !== false,
    )
    for (const document of gone) {
      mutations.push({
        patch: { id: document._id, set: { servos: { ...document.servos, active: false, syncedAt } } },
      })
    }
    if (gone.length > 0) summary.deactivated++
  }

  // 5. Commit in batches.
  for (let start = 0; start < mutations.length; start += BATCH_SIZE) {
    // oxlint-disable-next-line eslint/no-await-in-loop -- one batch at a time, in order: a later batch can patch what an earlier one created
    await sanity.mutate(mutations.slice(start, start + BATCH_SIZE), {
      returnFirst: false,
      returnDocuments: false,
      visibility: "sync",
      tag: TAG,
    })
  }

  return summary
}

/** Creates or repairs the metadata that tells the language switcher these documents belong together. */
function translationMutations(
  section: string,
  servosId: string,
  languages: readonly string[],
  metadataById: Map<string, ExistingMetadata>,
  summary: SyncSummary,
): Mutation[] {
  const id = offeringMetadataId(section, servosId)
  const wanted: TranslationValue[] = languages.map((language) => ({
    _key: language,
    _type: "internationalizedArrayReferenceValue",
    language,
    value: { _type: "reference", _ref: offeringDocumentId(section, servosId, language), _weak: true },
  }))
  const existing = metadataById.get(id)

  if (!existing) {
    summary.translations++
    return [
      {
        createIfNotExists: {
          _id: id,
          _type: "translation.metadata",
          schemaTypes: ["offering"],
          translations: wanted,
        },
      },
    ]
  }

  const current = existing.translations ?? []
  const complete =
    existing.schemaTypes?.includes("offering") &&
    wanted.every(
      (translation) =>
        current.filter((entry) => entry.language === translation.language).length === 1 &&
        current.some(
          (entry) => entry.language === translation.language && entry.value?._ref === translation.value._ref,
        ),
    )
  if (complete) return []

  // Keep entries for languages this site no longer lists; replace the rest.
  const others = current.filter((entry) => !languages.includes(entry.language ?? ""))
  summary.translations++
  return [
    {
      patch: {
        id,
        set: { schemaTypes: ["offering"], translations: [...others, ...wanted] },
      },
    },
  ]
}
