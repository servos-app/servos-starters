import type { Mutation, SanityClient } from "@sanity/client"
import { describe, expect, it } from "vitest"

import type { ServosClient } from "../../lib/servos/client"
import { offeringDocumentId, offeringMetadataId, syncOfferings, type ServosLink } from "./offerings"

type Record = { public_id: string; name: string }
type Existing = { _id: string; language?: string; servos?: Partial<ServosLink> }
type Metadata = { _id: string; schemaTypes: string[]; translations: { language: string; value: { _ref: string } }[] }

/** A SERVOS client that lists these stays. `null` makes the list call fail. */
function fakeServos(stays: Record[] | null) {
  const list = async (records: Record[] | null) => {
    if (!records) throw new Error("SERVOS is down")
    return records
  }
  return {
    accommodations: () => list(stays),
    services: () => list([]),
    events: () => list([]),
    passes: () => list([]),
    packages: () => list([]),
  } as unknown as ServosClient
}

/** A Sanity client with these offering and translation documents. It records every mutation it gets. */
function fakeSanity(documents: Existing[] = [], metadata: Metadata[] = []) {
  const mutations: Mutation[] = []
  const client = {
    fetch: async (query: string) => (query.includes("translation.metadata") ? metadata : documents),
    mutate: async (batch: Mutation[]) => {
      mutations.push(...batch)
    },
  }
  return { client: client as unknown as SanityClient, mutations }
}

/** The patches among the mutations. The sync always patches by document id. */
function patches(mutations: Mutation[]) {
  return mutations.flatMap((mutation) => ("patch" in mutation && "id" in mutation.patch ? [mutation.patch] : []))
}

const languages = ["nb", "en"]
const sync = (sanity: SanityClient, servos: ServosClient) =>
  syncOfferings({ sanity, servos, languages, sections: ["stays"] })

const link = (id: string, name: string, active = true): Partial<ServosLink> => ({ section: "stays", id, name, active })

describe("syncOfferings", () => {
  it("creates one document per offering and language, and links the languages", async () => {
    const { client, mutations } = fakeSanity()
    const summary = await sync(client, fakeServos([{ public_id: "cod", name: "Cod Room" }]))

    expect(summary).toMatchObject({ created: 2, updated: 0, deactivated: 0, total: 2, translations: 1 })
    const created = mutations.flatMap((mutation) =>
      "createIfNotExists" in mutation ? [mutation.createIfNotExists] : [],
    )
    expect(created.map((document) => document._id)).toEqual([
      offeringDocumentId("stays", "cod", "nb"),
      offeringDocumentId("stays", "cod", "en"),
      offeringMetadataId("stays", "cod"),
    ])
    expect(created[0]).toMatchObject({
      _type: "offering",
      language: "nb",
      servos: { section: "stays", id: "cod", name: "Cod Room", active: true },
    })
  })

  it("writes only `language` and `servos` on offering documents", async () => {
    const { client, mutations } = fakeSanity([
      { _id: offeringDocumentId("stays", "cod", "nb"), language: "nb", servos: link("cod", "Old name") },
    ])
    await sync(client, fakeServos([{ public_id: "cod", name: "Cod Room" }]))

    // The Norwegian document exists and gets a patch; the English one is created.
    const createdOfferings = mutations.flatMap((mutation) =>
      "createIfNotExists" in mutation && mutation.createIfNotExists._type === "offering"
        ? [mutation.createIfNotExists]
        : [],
    )
    expect(createdOfferings.map((document) => Object.keys(document).toSorted())).toEqual([
      ["_id", "_type", "language", "servos"],
    ])
    const offeringPatches = patches(mutations).filter(
      (patch) => typeof patch.id === "string" && patch.id.startsWith("offering-"),
    )
    expect(offeringPatches.map((patch) => ({ set: Object.keys(patch.set ?? {}), unset: patch.unset }))).toEqual([
      { set: ["servos"], unset: undefined },
    ])
  })

  it("never deletes: an offering gone from SERVOS is marked inactive", async () => {
    const goneId = offeringDocumentId("stays", "gone", "nb")
    const { client, mutations } = fakeSanity([
      { _id: goneId, language: "nb", servos: link("gone", "Old Loft") },
      { _id: `drafts.${goneId}`, language: "nb", servos: link("gone", "Old Loft") },
    ])
    const summary = await sync(client, fakeServos([]))

    expect(mutations.some((mutation) => "delete" in mutation)).toBe(false)
    expect(summary.deactivated).toBe(1)
    const patched = patches(mutations)
    expect(patched.map((patch) => patch.id)).toEqual([goneId, `drafts.${goneId}`])
    expect(patched[0]?.set).toMatchObject({ servos: { id: "gone", name: "Old Loft", active: false } })
  })

  it("leaves a section alone when SERVOS cannot list it", async () => {
    const { client, mutations } = fakeSanity([
      { _id: offeringDocumentId("stays", "cod", "nb"), language: "nb", servos: link("cod", "Cod Room") },
    ])
    const summary = await syncOfferings({
      sanity: client,
      servos: fakeServos(null),
      languages,
      sections: ["stays", "experiences"],
    })

    expect(summary.failedSections).toEqual([{ section: "stays", message: "SERVOS is down" }])
    expect(summary.deactivated).toBe(0)
    expect(mutations).toEqual([])
  })

  it("fails when SERVOS cannot list any section", async () => {
    const { client } = fakeSanity()
    await expect(sync(client, fakeServos(null))).rejects.toThrow("Could not list any SERVOS section")
  })

  it("updates a renamed offering once, in its draft and its published copy", async () => {
    const id = offeringDocumentId("stays", "cod", "nb")
    const { client, mutations } = fakeSanity([
      { _id: id, language: "nb", servos: link("cod", "Cod Room") },
      { _id: `drafts.${id}`, language: "nb", servos: link("cod", "Cod Room") },
    ])
    const summary = await syncOfferings({
      sanity: client,
      servos: fakeServos([{ public_id: "cod", name: "Cod Suite" }]),
      languages: ["nb"],
      sections: ["stays"],
    })

    expect(summary.updated).toBe(1)
    expect(patches(mutations).map((patch) => patch.id)).toEqual([id, `drafts.${id}`])
  })

  it("changes nothing when Sanity already matches SERVOS", async () => {
    const id = offeringDocumentId("stays", "cod", "nb")
    const { client, mutations } = fakeSanity(
      [{ _id: id, language: "nb", servos: link("cod", "Cod Room") }],
      [
        {
          _id: offeringMetadataId("stays", "cod"),
          schemaTypes: ["offering"],
          translations: [{ language: "nb", value: { _ref: id } }],
        },
      ],
    )
    const summary = await syncOfferings({
      sanity: client,
      servos: fakeServos([{ public_id: "cod", name: "Cod Room" }]),
      languages: ["nb"],
      sections: ["stays"],
    })

    expect(summary).toMatchObject({ created: 0, updated: 0, deactivated: 0, translations: 0, total: 1 })
    expect(mutations).toEqual([])
  })
})

describe("offeringDocumentId", () => {
  it("replaces dots, so the id never becomes private", () => {
    expect(offeringDocumentId("stays", "a.b/c", "nb")).toBe("offering-stays-a_b_c-nb")
  })
})
