/**
 * Static marketing content for The Cove House Karachi, supplied by the hotel
 * owner. Sample/placeholder values are labelled as such and must be replaced
 * before publication. Availability, rates and prices are NEVER stored here;
 * Django is the source of truth for those.
 */

export const site = {
  name: "The Cove House Karachi",
  shortName: "The Cove House",
  tagline: "A Comfortable Stay in the Heart of Karachi",
  type: "Boutique Hotel",
  category: "3-Star Boutique Hotel (sample classification, not an official rating)",
  location: "Clifton, Karachi, Sindh, Pakistan",
  address: "Sample Address, Block 5, Clifton, Karachi, Sindh, Pakistan",
  totalRooms: 20,
  languages: ["English", "Urdu"],
  shortDescription:
    "The Cove House Karachi offers a comfortable and welcoming accommodation experience in Clifton. With thoughtfully designed rooms, essential modern amenities and convenient access to Karachi's popular commercial and leisure destinations, it is an ideal choice for business and leisure travellers.",
  longDescription: [
    "Welcome to The Cove House Karachi, a boutique hotel designed around comfort, convenience and personalised hospitality.",
    "Located in Clifton, Karachi, the hotel offers a selection of Standard, Twin, Deluxe and Family rooms. Each room is designed to provide a relaxing environment with comfortable bedding, modern facilities and essential amenities.",
    "Whether you are visiting Karachi for business, spending time with family or exploring the city, The Cove House provides a welcoming place to stay.",
    "Our focus is simple: comfortable accommodation, attentive service and a hassle-free booking experience.",
  ],
  targetGuests: [
    "Business travellers",
    "Families",
    "Couples",
    "Tourists",
    "Short-stay guests",
  ],
  sampleNotice:
    "Sample content: classification, address, contact details, hours and policies shown here are illustrative and must be approved by hotel management before publication.",
} as const;

export const contact = {
  address: site.address,
  phone: "+92 300 0000000",
  phoneHref: "tel:+923000000000",
  phoneNote: "Placeholder",
  email: "reservations@example.com",
  emailNote: "Placeholder",
  website: "www.example.com",
  websiteNote: "Placeholder",
  reception: "24 hours",
  receptionNote: "Sample",
  enquiries: "Daily, 9:00 AM – 10:00 PM",
  enquiriesNote: "Sample",
  instagram: "@thecovehouse",
  facebook: "The Cove House Karachi",
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/rooms", label: "Rooms" },
  { href: "/facilities", label: "Facilities" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

/** Facilities derived only from the hotel's supplied content. */
export const facilities = [
  {
    title: "24-hour reception",
    description: "Our reception desk is staffed around the clock (sample hours).",
    icon: "concierge",
  },
  {
    title: "Wi-Fi",
    description: "Wi-Fi is available in every room type.",
    icon: "wifi",
  },
  {
    title: "Air conditioning",
    description: "Every room is air conditioned.",
    icon: "snowflake",
  },
  {
    title: "Private bathroom",
    description: "Every room has a private bathroom with complimentary toiletries.",
    icon: "bath",
  },
  {
    title: "Work desk",
    description: "A work desk in each room suits business travellers.",
    icon: "desk",
  },
  {
    title: "Television and wardrobe",
    description: "Every room includes a television and a wardrobe.",
    icon: "tv",
  },
  {
    title: "Mini refrigerator",
    description: "Available in Deluxe and Family rooms.",
    icon: "fridge",
  },
  {
    title: "English and Urdu spoken",
    description: "Our team can assist you in English and Urdu.",
    icon: "languages",
  },
] as const;

export type FacilityIcon = (typeof facilities)[number]["icon"];

export const images = {
  hero: {
    src: "/images/hero.jpg",
    alt: "Hotel building with balconies and palm trees",
  },
  about: { src: "/images/about.jpg", alt: "Comfortable hotel bedroom" },
  facilities: {
    src: "/images/facilities.jpg",
    alt: "Warmly lit room with garden doors",
  },
} as const;

export const gallery = [
  { src: "/images/hero.jpg", alt: "Hotel building with balconies and palm trees", caption: "The hotel" },
  { src: "/images/about.jpg", alt: "Bedroom with dark shutters and soft lighting", caption: "Bedroom" },
  { src: "/images/gallery-03.jpg", alt: "Spacious room with wide windows", caption: "Spacious room" },
  { src: "/images/rooms/deluxe.jpg", alt: "King bedroom with reading lamps", caption: "Deluxe room" },
  { src: "/images/gallery-01.jpg", alt: "Bedside lamp and cushions", caption: "Details" },
  { src: "/images/rooms/twin.jpg", alt: "Room with two beds", caption: "Twin room" },
  { src: "/images/gallery-02.jpg", alt: "Sunlit sitting area", caption: "Sitting area" },
  { src: "/images/rooms/family.jpg", alt: "Large room with sofa", caption: "Family room" },
  { src: "/images/gallery-04.jpg", alt: "Bedroom with timber floor and tall windows", caption: "Bedroom" },
  { src: "/images/rooms/standard.jpg", alt: "Standard room with upholstered headboard", caption: "Standard room" },
] as const;

/**
 * Marketing extras Django lacks, keyed by normalised Django room-type name
 * (lower-case). Only types Django returns are rendered.
 */
export interface RoomExtras {
  sizeSqFt: number;
  image: { src: string; alt: string };
}

export const roomExtras: Record<string, RoomExtras> = {
  standard: {
    sizeSqFt: 220,
    image: { src: "/images/rooms/standard.jpg", alt: "Standard room with a comfortable bed" },
  },
  twin: {
    sizeSqFt: 240,
    image: { src: "/images/rooms/twin.jpg", alt: "Twin room with two beds" },
  },
  deluxe: {
    sizeSqFt: 300,
    image: { src: "/images/rooms/deluxe.jpg", alt: "Deluxe room with a king bed" },
  },
  family: {
    sizeSqFt: 400,
    image: { src: "/images/rooms/family.jpg", alt: "Family room with sofa and large bed" },
  },
};

export function normaliseRoomName(name: string): string {
  return name.trim().toLowerCase();
}

export function getRoomExtras(name: string): RoomExtras | undefined {
  return roomExtras[normaliseRoomName(name)];
}

export const policies = [
  {
    title: "Check-in and check-out",
    items: [
      "Check-in: 2:00 PM",
      "Check-out: 12:00 PM",
      "Early check-in: subject to availability.",
      "Late check-out: subject to availability and additional charges.",
    ],
  },
  {
    title: "Children",
    items: [
      "Children are welcome.",
      "Children must be included in the booking occupancy.",
      "Additional bedding is subject to availability.",
    ],
  },
  {
    title: "Cancellation",
    items: [
      "Flexible bookings can be cancelled free of charge up to 48 hours before check-in.",
      "Cancellations within 48 hours may incur a one-night charge.",
      "Non-refundable bookings cannot be cancelled for a refund.",
    ],
  },
  {
    title: "Payment",
    items: [
      "Payment arrangements are confirmed by the hotel.",
      "Rates are displayed in Pakistani Rupees (PKR).",
      "Additional services may incur separate charges.",
    ],
  },
  {
    title: "General rules",
    items: [
      "Valid identification is required at check-in.",
      "Guests must provide accurate booking information.",
      "Smoking is not permitted inside guest rooms.",
      "Guests are expected to respect other hotel residents.",
      "Special requests are subject to availability.",
    ],
  },
] as const;

export const policiesNotice =
  "All policies and charges are illustrative sample content and must be approved by hotel management before publication.";
