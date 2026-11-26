export interface Money {
  cents: number
  currency: string
  amount: number
  formatted: string
  abbreviated: string
}

export interface Media {
  id: string
  file_url: string
  display_url: string
  thumbnail_url: string
  srcset?: string
}

export interface Accommodation {
  public_id: string
  name: string
  description?: string
  short_description?: string
  capacity: number
  base_rate: Money
  min_stay_nights: number
  max_stay_nights?: number
  check_in_time: string
  check_out_time: string
  thumbnail_url?: string
  medias: Media[]
  included_addon_names: string[]
  lowest_nightly_rate: Money
}

export interface Guests {
  adults: number
  children: number
  infants: number
}

export interface StayDates {
  checkIn?: string
  checkOut?: string
}

export type StaySearchParams = Guests & StayDates

export interface StayOffer {
  accommodation_id: string
  bookable: boolean
  rooms_left: number
  nights?: number
  total?: Money
  nightly_average?: Money
  free_cancellation_until?: string
}

export interface StaySearchResult extends Guests {
  check_in: string
  check_out: string
  offers: StayOffer[]
}

export interface AvailabilityDate {
  date: string
  available: boolean
  available_for_checkout: boolean
  min_nights?: number | null
  max_nights?: number | null
}

export interface CartItemPrices {
  unit: Money
  subtotal: Money
  discount: Money
  tax: Money
  total: Money
}

export interface CartItem {
  public_id: string
  kind: "stay" | "ticket" | "booking" | "pass" | "product"
  title: string
  summary: string
  quantity: number
  starts_at?: string
  ends_at?: string
  thumbnail?: Media | null
  prices: CartItemPrices
  accommodation_id?: string
  accommodation_name?: string
  check_in_date?: string
  check_out_date?: string
  duration_nights?: number
  occupancy?: Guests
  event_id?: string
  event_name?: string
  ticket_variant_name?: string
  service_id?: string
  service_name?: string
  service_variant_name?: string
  guest_count?: number
  pass_product_id?: string
  pass_product_name?: string
  unit_count?: number
  package_id?: string | null
}

export interface CartTotals {
  subtotal: Money
  tax: Money
  discount: Money
  entitlement_redemption: Money
  total: Money
}

export interface Cart {
  id: string
  status: "active" | "expired" | "paid" | "completed"
  checkout_url: string
  currency: string
  items_count: number
  total_quantity: number
  items_expire_at?: string | null
  items: CartItem[]
  packages?: CartPackage[]
  totals: CartTotals
}

export type CartItemParams =
  | {
      type: "stay"
      attributes: {
        accommodation_id: string
        check_in_date: string
        check_out_date: string
        occupancy: Guests
      }
    }
  | {
      type: "ticket"
      attributes: { ticket_variant_id: string; quantity: number }
    }
  | {
      type: "booking"
      attributes: {
        service_id: string
        service_variant_id: string
        starts_at: string
        guest_count: number
        preferred_staff_resource_id?: string
      }
    }
  | { type: "pass"; attributes: { pass_product_id: string; quantity?: number } }

export interface OrganizationAddress {
  line_1?: string
  line_2?: string
  city?: string
  state_province?: string
  postal_code?: string
  country_code?: string
  latitude?: number | string
  longitude?: number | string
}

export interface Organization {
  public_id: string
  name: string
  description?: string
  currency: string
  time_zone: string
  logo_url?: string
  address: OrganizationAddress
  medias: Media[]
}

export interface ServiceVariant {
  public_id: string
  name: string
  description?: string
  duration_minutes: number
  capacity?: number
  position: number
  price: Money
  sales_currently_open: boolean
}

export interface ServiceResource {
  public_id: string
  name: string
  thumbnail_url?: string
}

export interface Service {
  public_id: string
  name: string
  description?: string
  short_description?: string
  kind: "appointment" | "class"
  booking_mode: "exclusive" | "shared"
  capacity: number
  default_duration_minutes: number
  slot_interval_minutes: number
  booking_cutoff_minutes: number
  min_advance_hours?: number
  max_advance_days?: number
  allow_customer_resource_preference: boolean
  thumbnail?: Media | null
  medias: Media[]
  resources: ServiceResource[]
  service_variants: ServiceVariant[]
}

export interface ServiceSlot {
  starts_at: string
  ends_at: string
  available: boolean
  available_capacity: number
  total_capacity: number
  price: Money
  available_resources: { id: string; name: string }[]
}

export interface ServiceAvailabilityDate {
  date: string
  available: boolean
  slots: ServiceSlot[]
}

export interface TicketVariant {
  public_id: string
  name: string
  description?: string
  available: boolean
  available_capacity: number
  capacity?: number
  position: number
  price: Money
  sales_windows?: { start_at: string; end_at: string }[] | null
  valid_windows?: { start_at: string; end_at: string }[] | null
}

export interface ServosEvent {
  public_id: string
  slug: string
  name: string
  description?: string
  short_description?: string
  category: string
  dtstart: string
  dtend: string
  duration: number
  all_day: boolean
  capacity: number
  thumbnail_url?: string
  medias: Media[]
  ticket_variants: TicketVariant[]
}

export interface PassEligibility {
  id: string
  name: string
}

export interface Pass {
  public_id: string
  name: string
  description?: string
  short_description?: string
  unit_count: number
  price: Money
  unit_price: Money
  human_validity: string
  human_expiration: string
  thumbnail?: Media | null
  medias: Media[]
  eligibilities: PassEligibility[]
}

export interface PriceRange {
  min: Money
  max: Money
  from: boolean
}

export type PackageComponentKind = "room" | "addon" | "product" | "service" | "service_addon" | "ticket"

export type PackageQuantityRule = "per_stay" | "per_guest" | "per_night" | "per_guest_night"

export interface PackageOption {
  public_id: string
  name: string
  capacity?: number | null
  capacity_label?: string | null
  accommodation_id?: string | null
  service_id?: string | null
  service_variant_id?: string | null
  party_seats: boolean
  starts_at?: string | null
  starts_label?: string | null
  price?: Money | null
  thumbnail_url?: string | null
}

export type PackageBookingRole = "room" | "pick" | "included" | "extra"

export interface PackageComponent {
  public_id: string
  kind: PackageComponentKind
  name: string
  inclusion: "included" | "extra"
  booking_role: PackageBookingRole
  quantity_rule: PackageQuantityRule
  quantity_label: string
  prices_vary: boolean
  guest_picks: boolean
  asks_for_time: boolean
  price?: Money | null
  thumbnail_url?: string | null
  options: PackageOption[]
}

export interface PackageCheckIn {
  date: string
  min_nights: number
  max_nights: number
  nights: number[]
}

export interface Package {
  public_id: string
  name: string
  short_description?: string | null
  description?: string | null
  kind: "stay" | "bundle"
  asks_for_day: boolean
  dates_label: string
  nights_min?: number
  smallest_party: number
  largest_party: number
  room_choices?: string | null
  closed_reason?: string | null
  today: string
  event_starts_on?: string | null
  event_ends_on?: string | null
  price_label?: string | null
  price_unit_label?: string | null
  price_range?: PriceRange | null
  thumbnail_url?: string | null
  medias: Media[]
  components: PackageComponent[]
  component_groups: string[][]
}

export interface PackageDetail extends Package {
  check_ins?: PackageCheckIn[]
}

export interface PackageQuote {
  option_id?: string | null
  option?: PackageOption | null
  available: boolean
  from: boolean
  reason?: string | null
  total?: Money | null
}

export interface PackageExtra {
  component_id: string
  booked: boolean
  price?: Money | null
  reason?: string | null
}

export type PackageNextStep = "add" | "choose-date" | "choose-time" | "unavailable"

export interface PackageSearch {
  check_in_date?: string | null
  check_out_date?: string | null
  guests: number
  nights?: number | null
  dates_label?: string | null
  choices: Record<string, string>
  picks: Record<string, string>
  pick_component_ids: string[]
  extra_component_ids: string[]
  extras: PackageExtra[]
  slots: Record<string, string>
  seats: Record<string, number>
  service_starts_on?: string | null
  service_ends_on?: string | null
  chosen_quote?: PackageQuote | null
  quotes?: PackageQuote[]
  total?: Money | null
  next_step: PackageNextStep
  untimed_component_id?: string | null
}

export interface PackageSearchParams {
  packageId: string
  checkInDate?: string
  checkOutDate?: string
  guests?: number
  choices?: Record<string, string>
  extraComponentIds?: string[]
  slots?: Record<string, string>
}

export interface CartPackage {
  public_id: string
  package_id: string
  name: string
  description: string
  check_in_date?: string | null
  check_out_date?: string | null
  guests: number
  addon_lines: string[]
  item_ids: string[]
  total: Money
  thumbnail_url?: string | null
}

export interface CartPackageParams {
  package_id: string
  check_in_date?: string
  check_out_date?: string
  guests?: number
  choices?: Record<string, string>
  extra_component_ids?: string[]
  slots?: Record<string, string>
}
