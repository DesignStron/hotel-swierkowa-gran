export const CRM_BASE_URL = (
  process.env.NEXT_PUBLIC_CRM_URL || "http://localhost:3000"
).replace(/\/$/, "");

export const CRM_ORG_SLUG =
  process.env.NEXT_PUBLIC_CRM_ORG_SLUG || "hotel-swierkowa-gran";

export interface CrmService {
  id: string;
  name: string;
  description: string;
  category: string;
  durationMinutes: number;
  priceCents: number;
  depositCents: number;
  capacity: number;
}

export interface CrmConfig {
  organization: {
    slug: string;
    name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    description: string;
    checkInTime: string;
    checkOutTime: string;
    minNights: number;
    publicBookingEnabled: boolean;
    stripeEnabled: boolean;
    stripeRequireDeposit: boolean;
  };
  services: CrmService[];
}

export interface HotelAvailabilityResponse {
  mode: "nights";
  checkIn: string;
  checkOut: string;
  nights: number;
  freeCount: number;
  freeResourceId: string | null;
  closureReason: string | null;
  totalPriceCents: number;
  depositCents: number;
}

export interface SpaSlot {
  time: string;
  startAt: string;
  endAt: string;
  freeResourceId: string | null;
  freeStaffId: string | null;
  freeCount: number;
}

export interface SpaAvailabilityResponse {
  date: string;
  durationMinutes: number;
  closureReason: string | null;
  slots: SpaSlot[];
}

export const FALLBACK_SERVICES: CrmService[] = [
  {
    id: "srv-h-1",
    name: "Pokój Standard 2-osobowy",
    description:
      "Łóżko małżeńskie lub dwa pojedyncze, naturalny dąb, łazienka z deszczownicą i widok na ogród.",
    category: "Noclegi",
    durationMinutes: 1440,
    priceCents: 42000,
    depositCents: 12600,
    capacity: 2,
  },
  {
    id: "srv-h-2",
    name: "Pokój Deluxe z balkonem",
    description:
      "Przestronny pokój z prywatnym balkonem, panoramą Tatr, ekspresem kawowym i strefą wypoczynku.",
    category: "Noclegi",
    durationMinutes: 1440,
    priceCents: 59000,
    depositCents: 17700,
    capacity: 2,
  },
  {
    id: "srv-h-3",
    name: "Apartament Rodzinny (4 os.)",
    description:
      "Oddzielna sypialnia, jasny salon z sofą, aneks kuchenny oraz duże przeszklenia na las i góry.",
    category: "Apartamenty",
    durationMinutes: 1440,
    priceCents: 86000,
    depositCents: 25800,
    capacity: 4,
  },
  {
    id: "srv-h-4",
    name: "Strefa SPA & sauna (sesja prywatna)",
    description:
      "90-minutowa sesja na wyłączność: sauna fińska, jacuzzi, napary ziołowe z Podhala i strefa relaksu.",
    category: "Wellness",
    durationMinutes: 90,
    priceCents: 24000,
    depositCents: 7200,
    capacity: 4,
  },
];

export function formatPLN(cents: number): string {
  const val = Math.round(cents / 100);
  return `${String(val).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0")}\u00A0zł`;
}

export function formatNights(n: number): string {
  if (n === 1) return "1 doba";
  if (n >= 2 && n <= 4) return `${n} doby`;
  return `${n} dób`;
}

export function formatDateInput(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T12:00:00");
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setDate(d.getDate() + days);
  return formatDateInput(d);
}

export function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}

export function formatTriggerDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  if (Number.isNaN(d.getTime())) return "Wybierz datę";
  return d.toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTimeFromIso(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
