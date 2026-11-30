import { createFileRoute, notFound } from "@tanstack/react-router"
import { Check, Copy, Info, Plus, Search, ShoppingBag } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { ButtonLink } from "@/components/site/href-link"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, type ButtonVariants } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { ChoiceCard } from "@/components/ui/choice-card"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { FieldButton, FieldGroup } from "@/components/ui/field-button"
import { MediaFrame } from "@/components/ui/media"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Price } from "@/components/ui/price"
import { Row, Rows } from "@/components/ui/rows"
import { ScrollRow } from "@/components/ui/scroll-row"
import { Section } from "@/components/ui/section"
import { SectionHeading } from "@/components/ui/section-heading"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Stepper } from "@/components/ui/stepper"
import { cn } from "@/lib/utils"

/**
 * The design system: every token, type role and part in src/components/ui, with its import line.
 * It reads the live tokens, so it always shows what theme.css says now.
 * Development only. A production build answers 404 here.
 */
export const Route = createFileRoute("/design")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound()
  },
  head: () => ({ meta: [{ title: "Design system" }, { name: "robots", content: "noindex" }] }),
  component: DesignSystem,
})

const RULES: { topic: string; rule: ReactNode }[] = [
  { topic: "Text", rule: "Use a type role. Nothing is bold." },
  { topic: "Colour", rule: "Use a theme colour. black and white only on photos." },
  { topic: "Buttons", rule: "One size for every text button. Pick a variant, never a height or padding." },
  { topic: "Surfaces", rule: <code>{'<Section tone="band">'}</code> },
  { topic: "Two columns", rule: <code>split, md:sticky-below-header</code> },
  { topic: "Parts in columns", rule: "Measure the part, not the screen: @container with @md:, @xl: …" },
  { topic: "Motion", rule: "Name the properties. Use the theme curves. Give motion-reduce a fallback." },
  { topic: "Folders", rule: "ui → servos → site → modules → booking → routes. Import only from the left." },
]

const COLOURS = [
  { token: "background", use: "The surface" },
  { token: "foreground", use: "Text, lines, filled buttons" },
  { token: "muted-foreground", use: "Labels, units, captions" },
  { token: "secondary", use: "Selected rows, the frame behind a photo" },
  { token: "border", use: "Quiet lines" },
  { token: "destructive", use: "Errors" },
] as const

const TONES = [
  { name: "Paper", tone: "default", code: "<Section>", use: "The page" },
  { name: "Band", tone: "band", code: '<Section tone="band">', use: "Facts and booking between sections" },
  { name: "Dark", tone: "dark", code: '<Section tone="dark">', use: "Hero, dark modules, footer, menu" },
] as const

const TYPE_ROLES = [
  { role: "text-display", use: "The one big heading at the top of a page", sample: "Sleep by the fjord" },
  { role: "text-title", use: "Section headings", sample: "Our rooms" },
  { role: "text-heading", use: "Facts, prices, an offering's name on its page", sample: "Double room, sea view" },
  { role: "text-subtitle", use: "Card titles and step headings", sample: "Choose your dates" },
  {
    role: "text-body",
    use: "Running text",
    sample: "Twelve rooms above the old quay. Breakfast is served until eleven, and the sauna is warm from four.",
  },
  { role: "text-small", use: "Buttons, form values, captions, navigation", sample: "Check-in from 15:00" },
  { role: "text-micro", use: "Labels above fields and card titles", sample: "Arrival date" },
] as const

const LENGTHS = [
  { token: "--gutter", use: "The page edge", classes: "px-gutter, container" },
  { token: "--gap", use: "Between columns and cards", classes: "gap-grid" },
  { token: "--header-height", use: "The fixed header. Content starts below it", classes: "h-header-height" },
] as const

const UTILITIES = [
  { name: "container", use: "The page column, with the gutter at both edges" },
  { name: "page-end", use: "Space before the footer. None when the last block is a band" },
  { name: "split", use: "Two equal columns from medium screens. Headings in it fit their column" },
  { name: "fit-column", use: "A column outside split whose heading must fit it" },
  { name: "md:sticky-below-header", use: "The quiet column of a two-column grid stays in view" },
  { name: "text-trim", use: "Trims a one-line label to its capitals, like the heading roles" },
  { name: "link-underline", use: "A text link with a thin underline" },
  { name: "animate-rise", use: "Entry once per page view. Reduced motion gets a fade" },
] as const

const CURVES = [
  { name: "ease-out", className: "ease-out", use: "Things that enter or exit, press feedback" },
  { name: "ease-in-out", className: "ease-in-out", use: "Things that move on screen" },
  { name: "ease-drawer", className: "ease-drawer", use: "Drawers and sheets" },
] as const

const DURATIONS = [
  { what: "Press: scale to 0.97", time: "150 ms" },
  { what: "Hover and colour", time: "150 ms" },
  { what: "Accordion, popover", time: "150–250 ms" },
  { what: "Drawer, sheet", time: "200–320 ms" },
  { what: "Entry (animate-rise)", time: "640 ms" },
] as const

const BUTTON_VARIANTS: { variant: NonNullable<ButtonVariants["variant"]>; use: string }[] = [
  { variant: "outline", use: "The normal button" },
  { variant: "default", use: "The one main action in a step" },
  { variant: "ghost", use: "Quiet actions in panels" },
  { variant: "link", use: "An action inside text" },
  { variant: "destructive", use: "Remove, cancel" },
]

const PARTS = [
  { id: "button", name: "Button" },
  { id: "button-link", name: "ButtonLink" },
  { id: "badge", name: "Badge" },
  { id: "section", name: "Section" },
  { id: "section-heading", name: "SectionHeading" },
  { id: "rows", name: "Rows" },
  { id: "choice-card", name: "ChoiceCard" },
  { id: "price", name: "Price" },
  { id: "accordion", name: "Accordion" },
  { id: "field-button", name: "FieldButton" },
  { id: "stepper", name: "Stepper" },
  { id: "calendar", name: "Calendar" },
  { id: "popover", name: "Popover" },
  { id: "sheet", name: "Sheet" },
  { id: "drawer", name: "Drawer" },
  { id: "alert", name: "Alert" },
  { id: "skeleton", name: "Skeleton" },
  { id: "media", name: "MediaFrame" },
  { id: "scroll-row", name: "ScrollRow" },
] as const

const FOUNDATIONS = [
  { id: "rules", name: "Rules" },
  { id: "colour", name: "Colour" },
  { id: "type", name: "Type" },
  { id: "layout", name: "Layout" },
  { id: "motion", name: "Motion" },
] as const

function DesignSystem() {
  return (
    <main className="container pt-16 pb-24 md:pt-24 md:pb-32">
      <header className="grid gap-8 md:grid-cols-2 md:gap-grid">
        <div>
          <p className="text-micro text-muted-foreground">Development only</p>
          <h1 className="mt-4 text-display">Design system</h1>
        </div>
        <div className="flex flex-col gap-4 self-end">
          <p>
            Generic parts live in <code>src/components/ui</code>. Tokens and type roles live in{" "}
            <code>src/styles/theme.css</code>. Change a token there, and this page, the site and the booking pages
            change with it.
          </p>
          <p className="text-small text-muted-foreground">
            <code>npm run check</code> enforces the rules. <code>npm run fix</code> rewrites classes to Tailwind&apos;s
            shorter form and formats the code.
          </p>
        </div>
      </header>

      <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-grid">
        <nav aria-label="Design system" className="md:sticky md:top-10 md:self-start">
          <NavList title="Foundations" items={FOUNDATIONS} />
          <NavList title="Parts" items={PARTS} className="mt-8" />
        </nav>

        <div className="flex min-w-0 flex-col gap-24">
          <Group id="rules" title="Rules">
            <Rows>
              {RULES.map(({ topic, rule }) => (
                <Row key={topic} label={topic}>
                  {rule}
                </Row>
              ))}
            </Rows>
          </Group>

          <Group id="colour" title="Colour">
            <p className="max-w-[60ch] text-muted-foreground">
              Use the token names: <code>bg-background</code>, <code>text-muted-foreground</code>,{" "}
              <code>border-border</code>. A surface sets its own values, so the same class works on all three.
            </p>
            {TONES.map((surface) => (
              <Section key={surface.tone} tone={surface.tone} className="border border-border p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="text-subtitle">{surface.name}</h3>
                  <code className="text-micro text-muted-foreground">{surface.code}</code>
                </div>
                <p className="mt-2 text-small text-muted-foreground">{surface.use}</p>
                <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
                  {COLOURS.map(({ token, use }) => (
                    <li key={token} className="flex flex-col gap-2">
                      <span
                        aria-hidden
                        className="h-14 border border-border"
                        style={{ background: `var(--${token})` }}
                      />
                      <code className="text-micro">{token}</code>
                      <span className="text-micro text-muted-foreground">{use}</span>
                    </li>
                  ))}
                </ul>
              </Section>
            ))}
          </Group>

          <Group id="type" title="Type">
            <p className="max-w-[60ch] text-muted-foreground">
              Seven roles, one weight. Sizes grow with the screen. The numbers show the size and line height at this
              window width. The four heading roles are trimmed to their capitals and baseline (text-box), so the space
              you set around a heading is the space you see. Display and title keep every word on one line: a heading
              with a long word gets smaller.
            </p>
            <ul className="border-t border-foreground/60">
              {TYPE_ROLES.map((entry) => (
                <TypeRole key={entry.role} {...entry} />
              ))}
            </ul>
          </Group>

          <Group id="layout" title="Layout">
            <ul className="flex flex-col gap-5">
              {LENGTHS.map((length) => (
                <LengthBar key={length.token} {...length} />
              ))}
            </ul>
            <Rows>
              {UTILITIES.map(({ name, use }) => (
                <Row key={name} label={<code>{name}</code>}>
                  {use}
                </Row>
              ))}
            </Rows>
          </Group>

          <Group id="motion" title="Motion">
            <CurveDemo />
            <Rows>
              {DURATIONS.map(({ what, time }) => (
                <Row key={what} label={what}>
                  {time}
                </Row>
              ))}
            </Rows>
          </Group>

          <Group id="parts" title="Parts">
            <Parts />
          </Group>
        </div>
      </div>
    </main>
  )
}

function Parts() {
  const [guests, setGuests] = useState(2)
  const [day, setDay] = useState<Date>()

  return (
    <div className="flex flex-col gap-16">
      <Part
        id="button"
        name="Button"
        importLine='import { Button } from "@/components/ui/button"'
        summary="The one button for the site and the SERVOS kit. Every text button has the same height and sentence case."
      >
        <Example label="Variants">
          {BUTTON_VARIANTS.map(({ variant, use }) => (
            <Button key={variant} variant={variant} title={use}>
              {variant}
            </Button>
          ))}
        </Example>
        <Example label="On a photo: light" className="bg-night p-6">
          <Button variant="light">Book now</Button>
        </Example>
        <Example label="Round icon buttons: icon, icon-sm">
          <Button size="icon" aria-label="Add">
            <Plus strokeWidth={1.25} />
          </Button>
          <Button size="icon-sm" aria-label="Search">
            <Search strokeWidth={1.25} />
          </Button>
        </Example>
        <Example label="Disabled">
          <Button disabled>Sold out</Button>
        </Example>
      </Part>

      <Part
        id="button-link"
        name="ButtonLink"
        importLine='import { ButtonLink } from "@/components/site/href-link"'
        summary="A link that looks like a Button. It takes the same variants, and moves inside the app without a page load."
      >
        <Example label="Internal address">
          <ButtonLink href="/">Go to the site</ButtonLink>
          <ButtonLink href="/" variant="default">
            Book now
          </ButtonLink>
        </Example>
      </Part>

      <Part
        id="badge"
        name="Badge"
        importLine='import { Badge } from "@/components/ui/badge"'
        summary="outline: a short status next to a name. count: a number on a button's corner."
      >
        <Example label="outline">
          <span className="text-small">
            Sea suite <Badge className="ml-2 align-middle">Sold out</Badge>
          </span>
        </Example>
        <Example label="count">
          <Button size="icon" aria-label="Cart, 2 items" className="relative">
            <ShoppingBag strokeWidth={1.25} />
            <Badge variant="count" aria-hidden className="absolute -top-1 -right-1">
              2
            </Badge>
          </Button>
        </Example>
      </Part>

      <Part
        id="section"
        name="Section"
        importLine='import { Section } from "@/components/ui/section"'
        summary="A page block. tone sets the surface and tells the header to turn light over dark. space sets the padding."
      >
        {TONES.map(({ tone }) => (
          <Section key={tone} tone={tone} space="md" className="border border-border px-6">
            <code className="text-small">
              {tone === "default" ? '<Section space="md">' : `<Section tone="${tone}" space="md">`}
            </code>
          </Section>
        ))}
      </Part>

      <Part
        id="section-heading"
        name="SectionHeading"
        importLine='import { SectionHeading } from "@/components/ui/section-heading"'
        summary="A section's title with an optional action on the right. It wraps on a phone."
      >
        <SectionHeading title="Our rooms" action={<Button>All rooms</Button>} />
      </Part>

      <Part
        id="rows"
        name="Rows"
        importLine='import { Row, Rows } from "@/components/ui/rows"'
        summary="Lined rows for facts and lists. A label sits on the left, the value on the right."
      >
        <Example label="With labels" className="block">
          <Rows>
            <Row label="Size">28 m²</Row>
            <Row label="Beds">One double bed</Row>
            <Row label="View">The fjord</Row>
          </Rows>
        </Example>
        <Example label="columns={2}" className="block">
          <Rows columns={2}>
            <Row>Sauna</Row>
            <Row>Bathtub</Row>
            <Row>Balcony</Row>
            <Row>Wi-Fi</Row>
          </Rows>
        </Example>
      </Part>

      <Part
        id="choice-card"
        name="ChoiceCard"
        importLine='import { ChoiceCard } from "@/components/ui/choice-card"'
        summary="One row in a list of choices. The row is the label of a hidden radio or checkbox. The selected row gets a filled dot and bg-secondary, on the page and on a grey band."
      >
        <Example label="On the page" className="block">
          <ChoiceDemo name="design-choice-page" />
        </Example>
        <Example label='In <Section tone="band">' className="block">
          <div className="tone-band p-5">
            <ChoiceDemo name="design-choice-band" />
          </div>
        </Example>
      </Part>

      <Part
        id="price"
        name="Price"
        importLine='import { Price } from "@/components/ui/price"'
        summary="An amount with an optional prefix and unit. The amount never breaks across lines. stacked puts the unit under it."
      >
        <Example label='size="body"'>
          <Price prefix="From" amount="1 450 kr" unit="per night" />
        </Example>
        <Example label='size="heading"'>
          <Price prefix="From" amount="1 450 kr" unit="per night" size="heading" />
        </Example>
        <Example label='layout="stacked": the bars at the bottom of booking pages'>
          <Price layout="stacked" amount="2 900 kr" unit="2 nights" />
        </Example>
      </Part>

      <Part
        id="accordion"
        name="Accordion"
        importLine='import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"'
        summary="Questions that open to show the answer. The open animation runs on the content's height."
      >
        <Example label='type="multiple"' className="block">
          <Accordion type="multiple" className="border-t border-foreground/60">
            <AccordionItem value="check-in">
              <AccordionTrigger>When can I check in?</AccordionTrigger>
              <AccordionContent>From 15:00. Leave your bags at the desk if you come early.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="dog">
              <AccordionTrigger>Can I bring my dog?</AccordionTrigger>
              <AccordionContent>Yes, in the rooms on the ground floor.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Example>
      </Part>

      <Part
        id="field-button"
        name="FieldButton"
        importLine='import { FieldButton, FieldGroup } from "@/components/ui/field-button"'
        summary="A labelled field that opens a picker. FieldGroup puts fields side by side with one line between."
      >
        <Example label="FieldGroup" className="block">
          <FieldGroup>
            <FieldButton label="Arrival" placeholder="Add date" />
            <FieldButton label="Guests" value="2 adults" placeholder="Add guests" />
          </FieldGroup>
        </Example>
      </Part>

      <Part
        id="stepper"
        name="Stepper"
        importLine='import { Stepper } from "@/components/ui/stepper"'
        summary="Minus, number, plus. The buttons stop at min and max."
      >
        <Example label={`value: ${guests}`}>
          <Stepper
            value={guests}
            onChange={setGuests}
            min={1}
            max={6}
            decreaseLabel="Fewer guests"
            increaseLabel="More guests"
          />
        </Example>
      </Part>

      <Part
        id="calendar"
        name="Calendar"
        importLine='import { Calendar } from "@/components/ui/calendar"'
        summary="A month grid for dates. It takes every react-day-picker prop."
      >
        <Example label={day ? day.toDateString() : 'mode="single"'}>
          <Calendar mode="single" selected={day} onSelect={setDay} />
        </Example>
      </Part>

      <Part
        id="popover"
        name="Popover"
        importLine='import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"'
        summary="A small panel that opens from its trigger, and grows from the trigger's side."
      >
        <Example label="Trigger">
          <Popover>
            <PopoverTrigger asChild>
              <Button>Open popover</Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-5 text-small">
              Pick a date and the number of guests. The prices update as you choose.
            </PopoverContent>
          </Popover>
        </Example>
      </Part>

      <Part
        id="sheet"
        name="Sheet"
        importLine='import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"'
        summary="A panel that slides in from an edge. The cart uses it."
      >
        <Example label='side="right"'>
          <Sheet>
            <SheetTrigger asChild>
              <Button>Open sheet</Button>
            </SheetTrigger>
            <SheetContent side="right" closeLabel="Close">
              <SheetHeader>
                <SheetTitle>Your stay</SheetTitle>
                <SheetDescription>Two nights, two adults.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </Example>
      </Part>

      <Part
        id="drawer"
        name="Drawer"
        importLine='import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"'
        summary="A panel that slides up from the bottom on a phone. Drag it down to close."
      >
        <Example label="Bottom">
          <Drawer>
            <DrawerTrigger asChild>
              <Button>Open drawer</Button>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Choose dates</DrawerTitle>
                <DrawerDescription>Drag down or press Escape to close.</DrawerDescription>
              </DrawerHeader>
              <div className="h-40" />
            </DrawerContent>
          </Drawer>
        </Example>
      </Part>

      <Part
        id="alert"
        name="Alert"
        importLine='import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"'
        summary="A message between lines. destructive is for errors."
      >
        <Example label="default" className="block">
          <Alert>
            <Info />
            <AlertTitle>Breakfast is included</AlertTitle>
            <AlertDescription>Served in the restaurant from 07:00 to 11:00.</AlertDescription>
          </Alert>
        </Example>
        <Example label="destructive" className="block">
          <Alert variant="destructive">
            <Info />
            <AlertTitle>The room is no longer free</AlertTitle>
            <AlertDescription>Choose other dates or another room.</AlertDescription>
          </Alert>
        </Example>
      </Part>

      <Part
        id="skeleton"
        name="Skeleton"
        importLine='import { Skeleton } from "@/components/ui/skeleton"'
        summary="A grey shape that holds the place of content while it loads."
      >
        <Example label="Loading row" className="block">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </Example>
      </Part>

      <Part
        id="media"
        name="MediaFrame"
        importLine='import { FadeImage, MediaFrame } from "@/components/ui/media"'
        summary="A grey frame that holds a photo's place. FadeImage fades the photo in when it has loaded."
      >
        <Example label='className="aspect-4/3"'>
          <MediaFrame className="aspect-4/3 w-64" />
        </Example>
      </Part>

      <Part
        id="scroll-row"
        name="ScrollRow"
        importLine='import { ScrollRow } from "@/components/ui/scroll-row"'
        summary="A row of cards that scrolls sideways, with arrows on a computer. Labels come in as props."
      >
        <Example label="perView={3}" className="block">
          <ScrollRow previousLabel="Previous" nextLabel="Next">
            {["Single", "Double", "Twin", "Suite", "Loft", "Cabin"].map((name) => (
              <div key={name}>
                <MediaFrame className="aspect-4/3" />
                <p className="mt-3 text-small">{name}</p>
              </div>
            ))}
          </ScrollRow>
        </Example>
      </Part>
    </div>
  )
}

function NavList({
  title,
  items,
  className,
}: {
  title: string
  items: readonly { id: string; name: string }[]
  className?: string
}) {
  return (
    <div className={className}>
      <p className="text-micro text-muted-foreground">{title}</p>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-small md:flex-col">
        {items.map(({ id, name }) => (
          <li key={id}>
            <a href={`#${id}`} className="transition-opacity duration-150 hover:opacity-60">
              {name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Group({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-10 flex-col gap-10">
      <h2 id={`${id}-title`} className="text-title">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** One part: its name, what it is for and its import line on the left, the examples on the right. */
function Part({
  id,
  name,
  importLine,
  summary,
  children,
}: {
  id: string
  name: string
  importLine: string
  summary: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid scroll-mt-10 gap-8 border-t border-foreground/60 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-grid"
    >
      <div className="flex flex-col gap-3 lg:sticky lg:top-10 lg:self-start">
        <h3 id={`${id}-title`} className="text-subtitle">
          {name}
        </h3>
        <p className="max-w-[44ch] text-small text-muted-foreground">{summary}</p>
        <CopyLine code={importLine} />
      </div>
      <div className="flex min-w-0 flex-col gap-8">{children}</div>
    </section>
  )
}

const CHOICES = ["Classroom Suite", "Teachers Room", "Garden Room"]

/** A working choice list for the ChoiceCard part. */
function ChoiceDemo({ name }: { name: string }) {
  const [picked, setPicked] = useState(CHOICES[0])

  return (
    <div role="radiogroup" aria-label="Room" className="flex flex-col border-t border-border">
      {CHOICES.map((choice) => (
        <ChoiceCard key={choice}>
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={choice === picked}
            onChange={() => setPicked(choice)}
          />
          <span className="flex-1 text-body">{choice}</span>
        </ChoiceCard>
      ))}
      <ChoiceCard fixed>
        <span className="flex-1 text-body">Breakfast</span>
        <span className="text-small text-muted-foreground">Included</span>
      </ChoiceCard>
    </div>
  )
}

function Example({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-micro text-muted-foreground">{label}</figcaption>
      <div className={cn("flex flex-wrap items-center gap-3", className)}>{children}</div>
    </figure>
  )
}

/** A line of code with a copy button. */
function CopyLine({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <div className="flex items-start gap-2 border-t border-border pt-3">
      <code className="min-w-0 flex-1 font-mono text-micro break-all">{code}</code>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={copied ? "Copied" : "Copy the import line"}
        onClick={() =>
          navigator.clipboard.writeText(code).then(
            () => setCopied(true),
            () => undefined,
          )
        }
      >
        {copied ? <Check strokeWidth={1.25} /> : <Copy strokeWidth={1.25} />}
      </Button>
    </div>
  )
}

function TypeRole({ role, use, sample }: { role: string; use: string; sample: string }) {
  const { ref, value } = useMeasured<HTMLParagraphElement>(fontSizeAndLineHeight)

  return (
    <li className="grid gap-4 border-b border-foreground/60 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-grid">
      <div className="flex flex-col gap-1">
        <code className="text-small">{role}</code>
        <span className="text-micro text-muted-foreground">{use}</span>
        <span className="text-micro text-muted-foreground tabular-nums">{value}</span>
      </div>
      <p ref={ref} className={cn(role, "min-w-0")}>
        {sample}
      </p>
    </li>
  )
}

function LengthBar({ token, use, classes }: { token: string; use: string; classes: string }) {
  const { ref, value } = useMeasured<HTMLSpanElement>(width)

  return (
    <li className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-3 text-small">
        <code>{token}</code>
        <span className="text-muted-foreground tabular-nums">{value}</span>
        <span className="text-muted-foreground">· {use}</span>
      </div>
      <span ref={ref} aria-hidden className="block h-2 bg-foreground" style={{ width: `var(${token})` }} />
      <code className="text-micro text-muted-foreground">{classes}</code>
    </li>
  )
}

/** Moves a dot across a track with each theme curve, so the curves can be compared side by side. */
function CurveDemo() {
  const [moved, setMoved] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-6">
        {CURVES.map(({ name, className, use }) => (
          <li key={name} className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3 text-small">
              <code>{name}</code>
              <span className="text-muted-foreground">{use}</span>
            </div>
            <div className="@container relative h-6 border-b border-border">
              <span
                aria-hidden
                className={cn(
                  "absolute bottom-1 left-0 size-4 rounded-full bg-foreground transition-transform duration-640 motion-reduce:transition-none",
                  className,
                  moved && "translate-x-[calc(100cqw-100%)]",
                )}
              />
            </div>
          </li>
        ))}
      </ul>
      <Button className="self-start" onClick={() => setMoved((value) => !value)}>
        Play
      </Button>
    </div>
  )
}

/**
 * A computed value of the element, read after it renders and again when the window resizes.
 * The page uses it to show what the fluid tokens are at the current width.
 */
function useMeasured<T extends HTMLElement>(measure: (element: HTMLElement) => string) {
  const ref = useRef<T>(null)
  const [value, setValue] = useState("")

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => setValue(measure(element))
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [measure])

  return { ref, value }
}

function px(value: number) {
  return `${Math.round(value * 10) / 10}px`
}

function fontSizeAndLineHeight(element: HTMLElement) {
  const style = getComputedStyle(element)
  return `${px(Number.parseFloat(style.fontSize))} / ${px(Number.parseFloat(style.lineHeight))}`
}

function width(element: HTMLElement) {
  return px(element.getBoundingClientRect().width)
}
