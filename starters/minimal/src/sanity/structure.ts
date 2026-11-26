import { ArchiveIcon } from "@sanity/icons/Archive"
import { CogIcon } from "@sanity/icons/Cog"
import { DocumentIcon } from "@sanity/icons/Document"
import { HomeIcon } from "@sanity/icons/Home"
import { MenuIcon } from "@sanity/icons/Menu"
import { SyncIcon } from "@sanity/icons/Sync"
import { TagIcon } from "@sanity/icons/Tag"
import type { ComponentType } from "react"
import type { StructureBuilder, StructureResolver, StructureResolverContext } from "sanity/structure"

import { bookingSections, bookingSectionTitles } from "../config/booking"
import { languages } from "../i18n/config"
import { apiVersion } from "./lib/api"
import { syncOfferingsNow } from "./sync/studio"

/** One list item per language, each opening the fixed document `<type>-<language>`. */
function perLanguageSingleton(S: StructureBuilder, type: string, title: string, icon: ComponentType) {
  return S.listItem()
    .id(type)
    .title(title)
    .icon(icon)
    .child(
      S.list()
        .title(title)
        .items(
          languages.map((language) =>
            S.listItem()
              .id(`${type}-${language.code}`)
              .title(`${title} (${language.label})`)
              .icon(icon)
              .child(
                S.document()
                  .schemaType(type)
                  .documentId(`${type}-${language.code}`)
                  .initialValueTemplate(`${type}-${language.code}`)
                  .title(`${title} (${language.label})`),
              ),
          ),
        ),
    )
}

function pagesPerLanguage(S: StructureBuilder) {
  return S.listItem()
    .id("pages")
    .title("Pages")
    .icon(DocumentIcon)
    .child(
      S.list()
        .title("Pages")
        .items(
          languages.map((language) =>
            S.listItem()
              .id(`pages-${language.code}`)
              .title(`Pages (${language.label})`)
              .icon(DocumentIcon)
              .child(
                S.documentList()
                  .id(`pages-${language.code}`)
                  .title(`Pages (${language.label})`)
                  .schemaType("page")
                  .filter(`_type == "page" && language == $language`)
                  .params({ language: language.code })
                  .initialValueTemplates([S.initialValueTemplateItem(`page-${language.code}`)]),
              ),
          ),
        ),
    )
}

/** A list of offering documents. The sync creates them, so the list has no create button. */
function offeringList(S: StructureBuilder, id: string, title: string, filter: string, params = {}) {
  return S.documentList()
    .id(id)
    .title(title)
    .schemaType("offering")
    .filter(filter)
    .params(params)
    .defaultOrdering([{ field: "servos.name", direction: "asc" }])
    .initialValueTemplates([])
}

/** Offerings → section → language. The SERVOS sync creates and updates these documents. */
function offerings(S: StructureBuilder, context: StructureResolverContext) {
  return S.listItem()
    .id("offerings")
    .title("Offerings")
    .icon(TagIcon)
    .child(
      S.list()
        .id("offerings")
        .title("Offerings")
        .menuItems([
          // A button in the list's header, not hidden in the "…" menu: editors look for it here.
          S.menuItem()
            .title("Sync from SERVOS now")
            .icon(SyncIcon)
            .showAsAction(true)
            .action(() => syncOfferingsNow(context.getClient({ apiVersion }))),
        ])
        .items([
          ...bookingSections.map((section) => {
            const title = bookingSectionTitles[section]
            return S.listItem()
              .id(`offerings-${section}`)
              .title(title)
              .icon(TagIcon)
              .child(
                S.list()
                  .id(`offerings-${section}`)
                  .title(title)
                  .items(
                    languages.map((language) =>
                      S.listItem()
                        .id(`offerings-${section}-${language.code}`)
                        .title(`${title} (${language.label})`)
                        .icon(TagIcon)
                        .child(
                          offeringList(
                            S,
                            `offerings-${section}-${language.code}`,
                            `${title} (${language.label})`,
                            `_type == "offering" && servos.section == $section && language == $language && servos.active != false`,
                            { section, language: language.code },
                          ),
                        ),
                    ),
                  ),
              )
          }),
          S.divider(),
          S.listItem()
            .id("offerings-removed")
            .title("Removed from SERVOS")
            .icon(ArchiveIcon)
            .child(
              offeringList(
                S,
                "offerings-removed",
                "Removed from SERVOS",
                `_type == "offering" && servos.active == false`,
              ),
            ),
        ]),
    )
}

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Content")
    .items([
      perLanguageSingleton(S, "home", "Home", HomeIcon),
      pagesPerLanguage(S),
      offerings(S, context),
      S.divider(),
      perLanguageSingleton(S, "navigation", "Navigation", MenuIcon),
      S.listItem()
        .id("settings")
        .title("Settings")
        .icon(CogIcon)
        .child(S.document().schemaType("settings").documentId("settings").title("Settings")),
    ])
