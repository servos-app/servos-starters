/**
 * Demo content for a new dataset: SERVOS Hotel, a small hotel in a former village school in the mountains.
 * Settings, a front page, navigation and eleven pages, in every language, laid out like a
 * design-hotel site. Safe to run again: it replaces the same documents.
 *
 * Run:  npm run seed
 * With photos:  SEED_PHOTOS_DIR=/path/to/photos npm run seed
 *
 * The seed uses the photos in that folder in file-name order (jpg, png, webp or avif).
 * Photo 1 is the first file, photo 2 the second, and so on; with fewer files it starts over.
 * Without a folder the pages have text only, and the photo boxes stay grey until you add photos in Studio.
 * Log in first with `npx sanity login`.
 */
import { createReadStream, existsSync, readdirSync } from "node:fs"
import { basename, join } from "node:path"
import { getCliClient } from "sanity/cli"

const client = getCliClient({ apiVersion: "2026-11-01" })
const LANGUAGES = ["nb", "en"] as const
type Language = (typeof LANGUAGES)[number]
type Text = Record<Language, string>

let counter = 0
const key = () => `k${(counter++).toString(36)}`
const t = (en: string, nb: string): Text => ({ en, nb })

// ---------------------------------------------------------------- photos

const photoDir = process.env.SEED_PHOTOS_DIR
const assetIds: string[] = []

if (photoDir) {
  if (!existsSync(photoDir)) throw new Error(`SEED_PHOTOS_DIR does not exist: ${photoDir}`)
  const files = readdirSync(photoDir)
    .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
    .toSorted()
  console.log(`Uploading ${files.length} photos from ${photoDir}…`)
  // Sanity keeps one asset per unique file, so running the seed again does not duplicate photos.
  for (let index = 0; index < files.length; index += 6) {
    const batch = files.slice(index, index + 6)
    // oxlint-disable-next-line eslint/no-await-in-loop -- six uploads at a time keeps Sanity under its rate limit
    const assets = await Promise.all(
      batch.map((file) =>
        client.assets.upload("image", createReadStream(join(photoDir, file)), { filename: basename(file) }),
      ),
    )
    assetIds.push(...assets.map((asset) => asset._id))
  }
}

/** Photo number `n` (1-based) from the photo folder, or nothing when there is no folder. */
function photo(n: number, alt = "") {
  if (assetIds.length === 0) return undefined
  return { _type: "media", alt, asset: { _type: "reference", _ref: assetIds[(n - 1) % assetIds.length] } }
}

function photos(...numbers: number[]) {
  return numbers.flatMap((n) => {
    const item = photo(n)
    return item ? [{ _key: key(), ...item }] : []
  })
}

// ---------------------------------------------------------------- building blocks

function blocks(...paragraphs: string[]) {
  return paragraphs.map((text) => ({
    _type: "block",
    _key: key(),
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: key(), text, marks: [] }],
  }))
}

const bookingLink = (label: string, section?: string) => ({
  _type: "link",
  _key: key(),
  label,
  kind: "booking",
  booking: { _type: "servosOffering", section },
})

const pageLink = (label: string, page: string, language: Language) => ({
  _type: "link",
  _key: key(),
  label,
  kind: "page",
  page: { _type: "reference", _ref: `page-${page}-${language}` },
})

const urlLink = (label: string, url: string) => ({ _type: "link", _key: key(), label, kind: "url", url })

const hero = (fields: {
  eyebrow?: string
  heading: string
  text?: string
  image?: number
  links?: object[]
  tone?: string
}) => ({
  _type: "module.hero",
  _key: key(),
  tone: "light",
  ...fields,
  image: fields.image ? photo(fields.image) : undefined,
})

const text = (heading: string | undefined, ...paragraphs: string[]) => ({
  _type: "module.text",
  _key: key(),
  heading,
  content: blocks(...paragraphs),
})

const mediaText = (
  heading: string,
  image: number,
  side: "start" | "end",
  paragraphs: string[],
  links: object[] = [],
) => ({
  _type: "module.mediaText",
  _key: key(),
  heading,
  image: photo(image),
  imageSide: side,
  content: blocks(...paragraphs),
  links,
})

const features = (...items: [title: string, text: string][]) => ({
  _type: "module.features",
  _key: key(),
  items: items.map(([title, body]) => ({ _type: "feature", _key: key(), title, text: body })),
})

const banner = (heading: string, image: number, body: string, links: object[] = []) => ({
  _type: "module.banner",
  _key: key(),
  heading,
  image: photo(image),
  text: body,
  links,
})

const media = (image: number, width: "full" | "container" = "full", caption?: string) => ({
  _type: "module.media",
  _key: key(),
  image: photo(image),
  width,
  caption,
})

const gallery = (heading: string | undefined, numbers: number[], links: object[] = []) => ({
  _type: "module.gallery",
  _key: key(),
  heading,
  images: photos(...numbers),
  links,
})

const offerings = (heading: string, section: string, tone = "light", limit = 6) => ({
  _type: "module.offerings",
  _key: key(),
  heading,
  section,
  limit,
  tone,
})

const faq = (heading: string, ...items: [question: string, answer: string][]) => ({
  _type: "module.faq",
  _key: key(),
  heading,
  items: items.map(([question, answer]) => ({ _type: "question", _key: key(), question, answer })),
})

const staySearch = (heading: string, body: string) => ({ _type: "module.staySearch", _key: key(), heading, text: body })

// ---------------------------------------------------------------- shared text

const common = {
  book: t("Book now", "Bestill nå"),
  rooms: t("Rooms", "Rom"),
  ourRooms: t("Our rooms", "Våre rom"),
  readMore: t("Read more", "Les mer"),
  bookNow: t("Book now", "Bestill nå"),
  bookText: t(
    "Book directly with us for the best price and an early check-in when the room is ready.",
    "Bestill direkte hos oss for beste pris og tidlig innsjekk når rommet er klart.",
  ),
  address: t("SERVOS Hotel\nSkoleveien 1\n0000 Bergedal, Norway", "SERVOS Hotel\nSkoleveien 1\n0000 Bergedal"),
}

// ---------------------------------------------------------------- pages

interface PageSpec {
  id: string
  slug: Text
  title: Text
  modules: (l: Language) => object[]
}

const pages: PageSpec[] = [
  {
    id: "hotel",
    slug: t("hotel", "hotellet"),
    title: t("Hotel", "Hotellet"),
    modules: (l) => [
      hero({
        eyebrow: t("Hotel", "Hotellet")[l],
        heading: t("History, craft and calm", "Historie, håndverk og ro")[l],
        text: t(
          "The house was built in 1909 as the village school. The walls, the floors and the tall classroom windows are still here.\n\nToday it holds twenty-two rooms, a restaurant, a bar and a sauna in the forest. We kept what worked and changed what had to change.",
          "Huset ble bygget i 1909 som skolen i bygda. Veggene, gulvene og de høye vinduene i klasserommene står fortsatt.\n\nI dag rommer det tjueto rom, en restaurant, en bar og en badstue i skogen. Vi beholdt det som virket, og endret det som måtte endres.",
        )[l],
        image: 55,
      }),
      features(
        [
          t("Architecture", "Arkitektur")[l],
          t("A village school from 1909, opened up to the light.", "En bygdeskole fra 1909, åpnet mot lyset.")[l],
        ],
        [
          t("Rooms", "Rom")[l],
          t("Twenty-two rooms, from small doubles to suites.", "Tjueto rom, fra små dobbeltrom til suiter.")[l],
        ],
        [t("Interior", "Interiør")[l], t("Wood, linen and old school desks.", "Tre, lin og gamle skolepulter.")[l]],
        [t("Opened", "Åpnet")[l], t("As a hotel in 2021.", "Som hotell i 2021.")[l]],
      ),
      text(
        t("“We keep what the house already knew.”", "«Vi tar vare på det huset allerede kunne.»")[l],
        t(
          "We buy from the farms in the valley, fix before we replace, and heat the house with wood from the forest behind the school. Small choices, made every day.",
          "Vi handler fra gårdene i dalen, reparerer før vi bytter ut, og varmer huset med ved fra skogen bak skolen. Små valg, tatt hver dag.",
        )[l],
      ),
      mediaText(
        t("Architecture & design", "Arkitektur og design")[l],
        25,
        "start",
        [
          t(
            "The hall on the first floor was the school's gym. Now it is a lounge with the same windows and the same light.",
            "Salen i første etasje var skolens gymsal. Nå er det en salong med de samme vinduene og det samme lyset.",
          )[l],
        ],
        [pageLink(common.readMore[l], "architecture", l)],
      ),
      mediaText(
        t("Our team", "Folkene våre")[l],
        21,
        "end",
        [
          t(
            "About fifteen people keep the house running: cooks, hosts, cleaners and a carpenter. Most of them went to this school.",
            "Rundt femten personer holder huset i gang: kokker, verter, renholdere og en snekker. De fleste gikk på denne skolen.",
          )[l],
        ],
        [pageLink(t("Our philosophy", "Filosofien vår")[l], "philosophy", l)],
      ),
      banner(
        t("A house that was made for learning", "Et hus som ble bygget for læring")[l],
        8,
        t("Read how a closed school became a hotel.", "Les hvordan en nedlagt skole ble et hotell.")[l],
        [pageLink(common.readMore[l], "philosophy", l)],
      ),
      staySearch(common.bookNow[l], common.bookText[l]),
    ],
  },
  {
    id: "philosophy",
    slug: t("philosophy", "filosofi"),
    title: t("Philosophy", "Filosofi"),
    modules: (l) => [
      hero({
        eyebrow: t("Hotel", "Hotellet")[l],
        heading: t("Slow is a choice", "Ro er et valg")[l],
        text: t(
          "We think a good stay has few parts: a quiet room, honest food and time outside. Everything else we try to leave out.",
          "Vi tror et godt opphold har få deler: et stille rom, ærlig mat og tid ute. Alt annet prøver vi å la være.",
        )[l],
        image: 12,
      }),
      text(
        t("Fewer things, better made", "Færre ting, bedre laget")[l],
        t(
          "Every room has the same few things: a good bed, a reading lamp, a table by the window. We spend the money where you feel it.",
          "Hvert rom har de samme få tingene: en god seng, en leselampe, et bord ved vinduet. Vi bruker pengene der du merker det.",
        )[l],
      ),
      text(
        t("The season decides", "Sesongen bestemmer")[l],
        t(
          "The menu changes with the farms and the weather. In winter we ski from the door; in summer we walk up into the mountains.",
          "Menyen endrer seg med gårdene og været. Om vinteren går vi på ski fra døra; om sommeren går vi til fjells.",
        )[l],
      ),
      media(53),
      features(
        [
          t("Quiet", "Stille")[l],
          t("No music in the rooms. Thick walls.", "Ingen musikk på rommene. Tykke vegger.")[l],
        ],
        [t("Honest", "Ærlig")[l], t("Food from people we know.", "Mat fra folk vi kjenner.")[l]],
        [
          t("Outside", "Ute")[l],
          t("The mountains and the forest start at the door.", "Fjellene og skogen begynner ved døra.")[l],
        ],
      ),
      staySearch(common.bookNow[l], common.bookText[l]),
    ],
  },
  {
    id: "architecture",
    slug: t("architecture", "arkitektur"),
    title: t("Architecture & design", "Arkitektur og design"),
    modules: (l) => [
      hero({
        eyebrow: t("Hotel", "Hotellet")[l],
        heading: t("Architecture and design", "Arkitektur og design")[l],
        text: t(
          "Stone, pine and plaster from the school years, with new rooms built inside the old frame.",
          "Stein, furu og puss fra skoleårene, med nye rom bygget inn i den gamle rammen.",
        )[l],
        image: 6,
      }),
      mediaText(t("The gym bar", "Gymbaren")[l], 9, "end", [
        t(
          "The bar is built where the wall bars were in the old gym hall. We kept the lines on the floor and added light.",
          "Baren er bygget der ribbeveggene sto i den gamle gymsalen. Vi beholdt strekene i gulvet og la til lys.",
        )[l],
      ]),
      mediaText(t("Rooms in the classrooms", "Rom i klasserommene")[l], 27, "start", [
        t(
          "Each old classroom holds two or three rooms, so every room keeps the high ceiling and a tall window.",
          "Hvert gamle klasserom har to eller tre rom, slik at alle rommene beholder takhøyden og et høyt vindu.",
        )[l],
      ]),
      gallery(t("Details", "Detaljer")[l], [28, 18, 19, 48, 7, 56]),
      text(
        undefined,
        t(
          "Architects: Studio Nord (2019–2021). Furniture: made on site from old school desks and floorboards.",
          "Arkitekter: Studio Nord (2019–2021). Møbler: laget på stedet av gamle skolepulter og gulvbord.",
        )[l],
      ),
    ],
  },
  {
    id: "restaurant",
    slug: t("restaurant", "restaurant"),
    title: t("Restaurant", "Restaurant"),
    modules: (l) => [
      hero({
        eyebrow: t("Restaurant", "Restaurant")[l],
        heading: t("Taste of the valley", "Smaken av dalen")[l],
        text: t(
          "Breakfast 07–10\nLunch 12–15\nDinner 18–22\n\nOpen every day.\nTables for guests and visitors.",
          "Frokost 07–10\nLunsj 12–15\nMiddag 18–22\n\nÅpent hver dag.\nBord for gjester og besøkende.",
        )[l],
        image: 44,
        links: [
          urlLink(t("Book a table", "Bestill bord")[l], "mailto:table@example.com"),
          urlLink(t("Menu", "Meny")[l], "https://example.com/menu"),
        ],
      }),
      mediaText(t("Breakfast with a view", "Frokost med utsikt")[l], 14, "start", [
        t(
          "Bread from our oven, eggs from the farm up the valley, and coffee at the long tables by the window.",
          "Brød fra vår egen ovn, egg fra gården oppe i dalen og kaffe ved langbordene mot vinduet.",
        )[l],
      ]),
      mediaText(t("Dinner from the valley", "Middag fra dalen")[l], 16, "end", [
        t(
          "Game, mushrooms and cheese come in from the farms at four; the menu is written at five. Five courses or three, served at shared tables.",
          "Vilt, sopp og ost kommer inn fra gårdene klokka fire; menyen skrives klokka fem. Fem retter eller tre, servert ved felles bord.",
        )[l],
      ]),
      gallery(t("Discover our kitchen", "Bli kjent med kjøkkenet")[l], [5, 20, 30, 31, 17, 61]),
      faq(
        t("Good to know", "Godt å vite")[l],
        [
          t("Do I need to book a table?", "Må jeg bestille bord?")[l],
          t(
            "For dinner, yes. Breakfast and lunch are open to all.",
            "Til middag, ja. Frokost og lunsj er åpent for alle.",
          )[l],
        ],
        [
          t("Can you cook for allergies?", "Kan dere lage mat til allergikere?")[l],
          t(
            "Yes. Tell us when you book, and the kitchen plans for it.",
            "Ja. Si fra når du bestiller, så planlegger kjøkkenet for det.",
          )[l],
        ],
        [
          t("Is breakfast included?", "Er frokost inkludert?")[l],
          t("Yes, for every room booked on this site.", "Ja, for alle rom bestilt på denne siden.")[l],
        ],
      ),
      staySearch(common.bookNow[l], common.bookText[l]),
    ],
  },
  {
    id: "bar",
    slug: t("bar", "bar"),
    title: t("Bar", "Bar"),
    modules: (l) => [
      hero({
        eyebrow: t("Bar & lounge", "Bar og salong")[l],
        heading: t("In the old gym hall", "I den gamle gymsalen")[l],
        text: t(
          "Open from 16 every day.\nCocktails, natural wine and local beer.\n\nLive music on Fridays.",
          "Åpent fra 16 hver dag.\nCocktails, naturvin og lokalt øl.\n\nLivemusikk på fredager.",
        )[l],
        image: 2,
      }),
      mediaText(t("The bar & lounge", "Baren og salongen")[l], 24, "start", [
        t(
          "Low lights, red walls and the mountains outside. The bartenders mix with berries and herbs from the valley.",
          "Lavt lys, røde vegger og fjellene utenfor. Bartenderne blander med bær og urter fra dalen.",
        )[l],
      ]),
      mediaText(
        t("Live music", "Livemusikk")[l],
        40,
        "end",
        [
          t(
            "Bands and DJs play in the old hall on Fridays and on most summer nights.",
            "Band og DJ-er spiller i den gamle hallen på fredager og de fleste sommerkvelder.",
          )[l],
        ],
        [bookingLink(t("See events", "Se arrangementer")[l], "events")],
      ),
      banner(
        t("Sundown sessions", "Solnedgangskvelder")[l],
        58,
        t(
          "A DJ at the big window, every Saturday from June to August.",
          "En DJ ved det store vinduet, hver lørdag fra juni til august.",
        )[l],
      ),
      offerings(t("Coming up", "Det skjer")[l], "events"),
    ],
  },
  {
    id: "wellness",
    slug: t("wellness", "velvaere"),
    title: t("Wellness", "Velvære"),
    modules: (l) => [
      hero({
        eyebrow: t("Wellness", "Velvære")[l],
        heading: t("Sauna, forest and yoga", "Badstue, skog og yoga")[l],
        text: t(
          "A wood-fired sauna in the forest behind the school, a cold plunge tub, and morning yoga in the old gym hall.",
          "En vedfyrt badstue i skogen bak skolen, en stamp med kaldt vann og morgenyoga i den gamle gymsalen.",
        )[l],
        image: 62,
      }),
      mediaText(
        t("Sauna in the forest", "Badstue i skogen")[l],
        51,
        "start",
        [
          t(
            "The sauna is open from 07 to 22. Book a private hour, or share it with other guests.",
            "Badstua er åpen fra 07 til 22. Bestill en privat time, eller del den med andre gjester.",
          )[l],
        ],
        [bookingLink(t("Book the sauna", "Bestill badstue")[l], "experiences")],
      ),
      mediaText(t("Yoga in the gym hall", "Yoga i gymsalen")[l], 60, "end", [
        t(
          "Classes every morning at eight. Mats and blankets are ready; you bring yourself.",
          "Timer hver morgen klokka åtte. Matter og tepper står klare; du tar med deg selv.",
        )[l],
      ]),
      gallery(undefined, [26, 49, 37, 33, 12, 35]),
      offerings(t("Passes", "Klippekort")[l], "passes"),
    ],
  },
  {
    id: "offers",
    slug: t("offers", "tilbud"),
    title: t("Offers", "Tilbud"),
    modules: (l) => [
      hero({
        eyebrow: t("Offers", "Tilbud")[l],
        heading: t("Packages for every season", "Pakker for hver sesong")[l],
        text: t(
          "A room, dinner and something to do outside, at one price.",
          "Et rom, middag og noe å gjøre ute, til én pris.",
        )[l],
      }),
      offerings(t("Our packages", "Våre pakker")[l], "packages"),
      text(
        t("Best price guarantee", "Beste pris-garanti")[l],
        t(
          "You always pay the lowest price when you book here. If you find a lower one, we match it and add breakfast in bed.",
          "Du betaler alltid laveste pris når du bestiller her. Finner du en lavere, matcher vi den og legger til frokost på senga.",
        )[l],
      ),
      offerings(t("Our room types", "Romtypene våre")[l], "stays"),
      staySearch(common.bookNow[l], common.bookText[l]),
    ],
  },
  {
    id: "surroundings",
    slug: t("surroundings", "omgivelser"),
    title: t("Surroundings", "Omgivelser"),
    modules: (l) => [
      hero({
        eyebrow: t("Surroundings", "Omgivelser")[l],
        heading: t("Explore the surroundings", "Utforsk omgivelsene")[l],
        text: t(
          "Mountains on every side, the forest behind the house. Here are the places we send our guests.",
          "Fjell på alle kanter, skogen bak huset. Her er stedene vi sender gjestene våre til.",
        )[l],
        image: 46,
      }),
      mediaText(t("The peaks", "Tindene")[l], 10, "start", [
        t(
          "Six summits within an hour of the door, from easy ridges to real climbs.",
          "Seks topper innen en time fra døra, fra enkle rygger til ordentlig klatring.",
        )[l],
      ]),
      mediaText(t("The forest", "Skogen")[l], 37, "end", [
        t(
          "The paths start behind the school. In August and September the forest is full of berries and mushrooms.",
          "Stiene starter bak skolen. I august og september er skogen full av bær og sopp.",
        )[l],
      ]),
      mediaText(t("Ski touring", "Toppturer")[l], 11, "start", [
        t(
          "From February to May, our guides take small groups up and ski down to the village.",
          "Fra februar til mai tar guidene våre med små grupper opp, og vi kjører ned til bygda.",
        )[l],
      ]),
      mediaText(t("The village", "Bygda")[l], 15, "end", [
        t(
          "Two cafés, a cheese dairy and a gallery, all within ten minutes on foot.",
          "To kafeer, et ysteri og et galleri, alt innen ti minutter til fots.",
        )[l],
      ]),
      offerings(t("Things to do", "Ting å gjøre")[l], "experiences", "dark"),
    ],
  },
  {
    id: "meetings",
    slug: t("meetings", "moter-og-selskap"),
    title: t("Meetings & celebrations", "Møter og selskap"),
    modules: (l) => [
      hero({
        eyebrow: t("Meetings & celebrations", "Møter og selskap")[l],
        heading: t("Room for a hundred", "Plass til hundre")[l],
        text: t(
          "Weddings, workshops and company retreats in the old gym hall.",
          "Bryllup, workshops og firmasamlinger i den gamle gymsalen.",
        )[l],
        image: 43,
      }),
      features(
        [t("Gym hall", "Gymsalen")[l], t("Up to 100 seated, 150 standing.", "Opptil 100 sittende, 150 stående.")[l]],
        [
          t("The classroom", "Klasserommet")[l],
          t(
            "Up to 30, with daylight, a long table and the old chalkboard.",
            "Opptil 30, med dagslys, langbord og den gamle tavla.",
          )[l],
        ],
        [t("Rooms", "Rom")[l], t("Twenty-two rooms for your guests.", "Tjueto rom til gjestene dine.")[l]],
      ),
      mediaText(t("Concerts and parties", "Konserter og fester")[l], 42, "start", [
        t(
          "A stage, a sound system and a bar that stays open as long as you need it.",
          "En scene, et lydanlegg og en bar som holder åpent så lenge dere trenger.",
        )[l],
      ]),
      mediaText(t("Workshops", "Workshops")[l], 41, "end", [
        t(
          "Bring the team and leave the laptops. We plan the days with you: work in the morning, the mountains in the afternoon.",
          "Ta med teamet og la laptopene ligge. Vi planlegger dagene sammen med dere: arbeid om morgenen, fjellet om ettermiddagen.",
        )[l],
      ]),
      faq(
        t("Questions", "Spørsmål")[l],
        [
          t("How early should we book?", "Hvor tidlig bør vi bestille?")[l],
          t(
            "Six months ahead for summer weekends, two months for the rest of the year.",
            "Seks måneder før for sommerhelger, to måneder resten av året.",
          )[l],
        ],
        [
          t("Can we rent the whole house?", "Kan vi leie hele huset?")[l],
          t("Yes, from Sunday to Thursday outside July.", "Ja, fra søndag til torsdag utenom juli.")[l],
        ],
      ),
      banner(
        t("Plan your event", "Planlegg arrangementet")[l],
        31,
        t("Write to us, and we answer within a day.", "Skriv til oss, så svarer vi innen et døgn.")[l],
        [urlLink(t("Write to us", "Skriv til oss")[l], "mailto:events@example.com")],
      ),
    ],
  },
  {
    id: "gallery",
    slug: t("gallery", "galleri"),
    title: t("Gallery", "Galleri"),
    modules: (l) => [
      hero({ eyebrow: t("Gallery", "Galleri")[l], heading: t("Discover the house", "Bli kjent med huset")[l] }),
      gallery(undefined, [4, 1, 22, 13, 3, 52, 59, 17, 31, 45, 29, 23, 9, 50, 34, 54, 57, 47]),
    ],
  },
  {
    id: "contact",
    slug: t("contact", "kontakt"),
    title: t("Contact", "Kontakt"),
    modules: (l) => [
      hero({
        eyebrow: t("Contact", "Kontakt")[l],
        heading: t("Find us", "Finn oss")[l],
        text: `${common.address[l]}\n\n+47 000 00 000\npost@example.com`,
        links: [urlLink(t("Write to us", "Skriv til oss")[l], "mailto:post@example.com")],
        image: 54,
      }),
      faq(
        t("Before you come", "Før du kommer")[l],
        [
          t("How do I get here?", "Hvordan kommer jeg hit?")[l],
          t(
            "Fly to the nearest airport and take the bus, or drive: there is free parking in the schoolyard.",
            "Fly til nærmeste flyplass og ta bussen, eller kjør: det er gratis parkering i skolegården.",
          )[l],
        ],
        [
          t("When can I check in?", "Når kan jeg sjekke inn?")[l],
          t(
            "From 15:00. Check out by 11:00. Ask us for an early room.",
            "Fra 15:00. Utsjekk innen 11:00. Spør oss om tidlig rom.",
          )[l],
        ],
        [
          t("Can I bring my dog?", "Kan jeg ta med hund?")[l],
          t(
            "Yes, in four of our rooms. Tell us when you book.",
            "Ja, på fire av rommene våre. Si fra når du bestiller.",
          )[l],
        ],
        [
          t("Is there Wi-Fi?", "Finnes det Wi-Fi?")[l],
          t("Yes, in the whole house. Not in the sauna.", "Ja, i hele huset. Ikke i badstua.")[l],
        ],
      ),
      staySearch(common.bookNow[l], common.bookText[l]),
    ],
  },
]

// ---------------------------------------------------------------- front page

const home = (l: Language) => [
  hero({
    tone: "dark",
    heading: t("A school in the mountains", "En skole i fjellet")[l],
    text: `${common.address[l]}\n\n${t("22 rooms in a former village school.\nRestaurant, bar and sauna.", "22 rom i en tidligere bygdeskole.\nRestaurant, bar og badstue.")[l]}`,
    image: 1,
    links: [bookingLink(common.book[l], "stays")],
  }),
  mediaText(
    t("Rooms that look out to the mountains", "Rom med utsikt mot fjellet")[l],
    59,
    "end",
    [
      t(
        "Twenty-two quiet rooms inside an old village school. Tall windows, wooden floors and nothing you do not need.",
        "Tjueto stille rom inne i en gammel bygdeskole. Høye vinduer, tregulv og ingenting du ikke trenger.",
      )[l],
    ],
    [pageLink(t("About the hotel", "Om hotellet")[l], "hotel", l)],
  ),
  features(
    [t("Design hotel", "Designhotell")[l], t("In a village school from 1909.", "I en bygdeskole fra 1909.")[l]],
    [
      t("In the mountains", "I fjellet")[l],
      t("Hiking and ski touring from the door.", "Fotturer og toppturer fra døra.")[l],
    ],
    [t("Sauna", "Badstue")[l], t("Wood-fired, open every day.", "Vedfyrt, åpen hver dag.")[l]],
    [
      t("Local kitchen", "Lokalt kjøkken")[l],
      t("Game from the forest, bread from our oven.", "Vilt fra skogen, brød fra egen ovn.")[l],
    ],
  ),
  offerings(common.ourRooms[l], "stays"),
  banner(
    t("Dinner at the long tables", "Middag ved langbordene")[l],
    30,
    t(
      "Five courses from the farms and the forest, every night from 18.",
      "Fem retter fra gårdene og skogen, hver kveld fra 18.",
    )[l],
    [pageLink(t("Restaurant", "Restaurant")[l], "restaurant", l)],
  ),
  mediaText(
    t("A bar in the gym hall", "En bar i gymsalen")[l],
    2,
    "start",
    [
      t(
        "Cocktails, natural wine and live music where the wall bars used to be.",
        "Cocktails, naturvin og livemusikk der ribbeveggene sto.",
      )[l],
    ],
    [pageLink(t("The bar", "Baren")[l], "bar", l)],
  ),
  mediaText(
    t("Sauna, forest and yoga", "Badstue, skog og yoga")[l],
    60,
    "end",
    [
      t(
        "Start the day with yoga in the gym hall and end it in the sauna in the forest.",
        "Start dagen med yoga i gymsalen og avslutt den i badstua i skogen.",
      )[l],
    ],
    [pageLink(t("Wellness", "Velvære")[l], "wellness", l)],
  ),
  media(53),
  text(
    t("Our location", "Beliggenhet")[l],
    t(
      "The hotel stands at the top of the village of Bergedal, with mountains on every side. The bus stops at the door.",
      "Hotellet ligger øverst i bygda Bergedal, med fjell på alle kanter. Bussen stopper ved døra.",
    )[l],
  ),
  offerings(t("Explore the surroundings", "Utforsk omgivelsene")[l], "experiences", "dark"),
  gallery(
    t("Explore our hotel", "Bli kjent med hotellet")[l],
    [3, 13, 31, 22, 17, 52],
    [pageLink(t("Gallery", "Galleri")[l], "gallery", l)],
  ),
  staySearch(common.bookNow[l], common.bookText[l]),
]

// ---------------------------------------------------------------- write

const transaction = client.transaction()

transaction.createOrReplace({
  _id: "settings",
  _type: "settings",
  siteName: "SERVOS Hotel",
  social: [
    { _type: "socialLink", _key: key(), label: "Instagram", url: "https://instagram.com" },
    { _type: "socialLink", _key: key(), label: "Facebook", url: "https://facebook.com" },
  ],
})

// The first seed made an "About us" page. The Hotel page replaces it.
transaction.delete("page-about-nb").delete("page-about-en").delete("translation-about")

for (const l of LANGUAGES) {
  for (const page of pages) {
    transaction.createOrReplace({
      _id: `page-${page.id}-${l}`,
      _type: "page",
      language: l,
      title: page.title[l],
      slug: { _type: "slug", current: page.slug[l] },
      modules: page.modules(l),
    })
  }

  transaction.createOrReplace({
    _id: `home-${l}`,
    _type: "home",
    language: l,
    title: t("Home", "Forside")[l],
    modules: home(l),
  })

  const link = (id: string) => {
    const page = pages.find((entry) => entry.id === id)
    if (!page) throw new Error(`The seed has no page "${id}".`)
    return pageLink(page.title[l], id, l)
  }
  transaction.createOrReplace({
    _id: `navigation-${l}`,
    _type: "navigation",
    language: l,
    header: [
      link("hotel"),
      bookingLink(t("Rooms & suites", "Rom og suiter")[l], "stays"),
      link("restaurant"),
      link("bar"),
      link("wellness"),
      link("offers"),
      link("surroundings"),
      link("gallery"),
      link("contact"),
    ],
    footer: [link("philosophy"), link("architecture"), link("meetings"), link("gallery"), bookingLink(common.book[l])],
    footerText: `${common.address[l]}\n+47 000 00 000\npost@example.com`,
  })
}

// Links each page to its translation, for the language switcher and hreflang.
for (const page of pages) {
  transaction.createOrReplace({
    _id: `translation-${page.id}`,
    _type: "translation.metadata",
    schemaTypes: ["page"],
    translations: LANGUAGES.map((l) => ({
      _key: l,
      _type: "internationalizedArrayReferenceValue",
      language: l,
      value: { _type: "reference", _ref: `page-${page.id}-${l}`, _weak: true },
    })),
  })
}

const result = await transaction.commit()
console.log(
  `Seeded ${result.results.length} changes in ${client.config().dataset}${assetIds.length ? ` with ${assetIds.length} photos` : ""}.`,
)

// ---------------------------------------------------------------- room content

/**
 * Sample editor content for every synced room (`npm run sync` makes the documents).
 * It fills empty fields only, so it never overwrites what an editor wrote.
 */
const roomContent = (l: Language) => ({
  amenities: [
    t("Double bed 180 × 200 cm", "Dobbeltseng 180 × 200 cm"),
    t("Free Wi-Fi", "Gratis Wi-Fi"),
    t("22–28 square metres", "22–28 kvadratmeter"),
    t("Rain shower", "Regndusj"),
    t("View of the mountains or the forest", "Utsikt mot fjellet eller skogen"),
  ].map((label) => ({ _type: "amenity", _key: key(), text: label[l] })),
  quote: {
    text: t(
      "You wake up to the mountains and forget to check your phone.",
      "Du våkner til fjellene og glemmer å sjekke telefonen.",
    )[l],
    source: t("Guest, winter 2025", "Gjest, vinteren 2025")[l],
  },
  faq: [
    [
      t("Is the room quiet?", "Er rommet stille?"),
      t(
        "Yes. The walls are thick and there is no music in the rooms.",
        "Ja. Veggene er tykke, og det er ingen musikk på rommene.",
      ),
    ],
    [
      t("Can I get an extra bed?", "Kan jeg få en ekstraseng?"),
      t("Yes, for children under twelve. Ask us when you book.", "Ja, for barn under tolv. Spør oss når du bestiller."),
    ],
  ].map(([question, answer]) => ({ _type: "faqItem", _key: key(), question: question[l], answer: answer[l] })),
})

const rooms: { _id: string; language: Language }[] = await client.fetch(
  `*[_type == "offering" && servos.section == "stays" && !(_id in path("drafts.**"))]{ _id, language }`,
)
if (rooms.length > 0) {
  const roomTransaction = client.transaction()
  for (const room of rooms) roomTransaction.patch(room._id, (patch) => patch.setIfMissing(roomContent(room.language)))
  await roomTransaction.commit()
  console.log(`Added sample content to ${rooms.length} room documents.`)
} else {
  console.log("No synced rooms yet. Run `npm run sync`, then the seed again, for sample room content.")
}
