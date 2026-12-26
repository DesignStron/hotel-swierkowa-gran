"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Coffee,
  Mail,
  MapPin,
  Menu,
  Mountain,
  Phone,
  Sparkles,
  Users,
  Wifi,
  X,
} from "lucide-react";
import {
  FALLBACK_SERVICES,
  addDays,
  formatDateInput,
  formatPLN,
  type CrmConfig,
  type CrmService,
} from "@/lib/crm";
import {
  HOTEL_PHOTOS,
  STAY_PACKAGES,
  roomPhotoForService,
  type StayPackage,
} from "@/lib/photos";
import { CustomSelect } from "./CustomControls";
import { CustomDatePicker } from "./CustomDatePicker";
import { GallerySection } from "./GallerySection";
import { LiveBookingSection, type BookingMode } from "./LiveBookingSection";
import { Reveal } from "./Reveal";
import { RoomDetailModal } from "./RoomDetailModal";

export function HotelHomeClient({
  initialConfig,
}: {
  initialConfig: CrmConfig | null;
}) {
  const services: CrmService[] =
    initialConfig && initialConfig.services.length > 0
      ? initialConfig.services
      : FALLBACK_SERVICES;
  const roomServices = services.filter((s) => s.durationMinutes >= 1440);
  const spaAvailable = services.some((s) => s.durationMinutes < 1440);
  const org = initialConfig?.organization;

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [bookingMode, setBookingMode] = useState<BookingMode>("stay");
  const [selectedServiceId, setSelectedServiceId] = useState(
    roomServices[0]?.id ?? ""
  );
  const [detailRoom, setDetailRoom] = useState<CrmService | null>(null);
  const [prefillNote, setPrefillNote] = useState("");
  const [checkIn, setCheckIn] = useState(() =>
    addDays(formatDateInput(new Date()), 1)
  );
  const [checkOut, setCheckOut] = useState(() =>
    addDays(formatDateInput(new Date()), 3)
  );
  const [guestsCount, setGuestsCount] = useState(2);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setScrolled(y > 16);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenu) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenu(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileMenu]);

  const scrollToBooking = useCallback(
    (opts?: { serviceId?: string; mode?: BookingMode }) => {
      if (opts?.mode) setBookingMode(opts.mode);
      if (opts?.serviceId) setSelectedServiceId(opts.serviceId);
      const el = document.getElementById("rezerwacja");
      el?.scrollIntoView({ behavior: "smooth" });
    },
    []
  );

  const selectPackage = (pkg: StayPackage) => {
    const matched = roomServices.find((r) =>
      r.name.toLowerCase().includes(pkg.roomMatch)
    );
    if (matched) setSelectedServiceId(matched.id);
    setBookingMode("stay");
    setGuestsCount(pkg.guests);
    setCheckOut(addDays(checkIn, pkg.nights));
    setPrefillNote(pkg.noteText);
    const el = document.getElementById("rezerwacja");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const clearPrefillNote = useCallback(() => setPrefillNote(""), []);

  const navLinks = [
    { href: "#o-hotelu", label: "O hotelu" },
    { href: "#pokoje", label: "Pokoje" },
    { href: "#pakiety", label: "Pakiety" },
    { href: "#spa", label: "Wellness & SPA" },
    { href: "#restauracja", label: "Restauracja" },
    { href: "#galeria", label: "Galeria" },
    { href: "#kontakt", label: "Kontakt" },
  ];

  const todayMin = formatDateInput(new Date());

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#1c1917]">
      {/* Header */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-[background-color,color,border-color] duration-200 ${
          scrolled
            ? "bg-[#f7f5f0]/96 backdrop-blur-md border-b border-black/[0.08] text-[#1c1917]"
            : "bg-gradient-to-b from-black/55 to-transparent text-white"
        }`}
      >
        <div className="mx-auto max-w-[1320px] h-18 px-5 sm:px-8 flex items-center justify-between gap-4">
          <a href="#" className="font-serif text-[24px] tracking-[0.02em] font-medium whitespace-nowrap">
            Świerkowa Grań
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="opacity-90 hover:opacity-100 transition-opacity"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToBooking({ mode: "stay" })}
              className={`hidden sm:inline-flex h-9 items-center justify-center rounded-[5px] px-4 text-[13px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                scrolled
                  ? "bg-[#1b3b36] text-white hover:bg-[#132c28]"
                  : "bg-white text-[#1c1917] hover:bg-[#f7f5f0]"
              }`}
            >
              Zarezerwuj pobyt
            </button>
            <button
              type="button"
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-[6px] cursor-pointer"
              onClick={() => setMobileMenu(true)}
              aria-label="Otwórz menu"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="animate-menu-in fixed inset-0 z-50 bg-[#1c1917] text-white p-6 flex flex-col justify-between lg:hidden">
          <div className="flex items-center justify-between">
            <span className="font-serif text-[26px]">Świerkowa Grań</span>
            <button
              type="button"
              onClick={() => setMobileMenu(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 cursor-pointer"
              aria-label="Zamknij menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex flex-col gap-4 font-serif text-[30px]">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMobileMenu(false)}
                className="border-b border-white/10 pb-2.5"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileMenu(false);
              scrollToBooking({ mode: "stay" });
            }}
            className="h-12 w-full rounded-[6px] bg-white text-[14px] font-medium text-[#1c1917] cursor-pointer"
          >
            Zarezerwuj pobyt
          </button>
        </div>
      )}

      {/* Hero */}
      <section className="relative min-h-[92vh] flex flex-col justify-end">
        <img
          src={HOTEL_PHOTOS.hero}
          alt="Hotel Świerkowa Grań w Zakopanem"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/28 to-black/25" />

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 sm:px-8 pb-10 sm:pb-14 pt-32">
          <div className="max-w-[720px] mb-10">
            <h1 className="animate-hero-rise font-serif text-[46px] sm:text-[68px] lg:text-[78px] font-normal leading-[1.0] tracking-[-0.025em] text-white">
              Cisza Tatr w butikowym wydaniu
            </h1>
            <p
              style={{ animationDelay: "90ms" }}
              className="animate-hero-rise mt-5 text-[16px] sm:text-[18px] leading-relaxed text-white/85 max-w-[560px]"
            >
              Kameralny hotel na skraju tatrzańskiego lasu w Zakopanem. Prywatna
              strefa SPA, sezonowa kuchnia i bezpośrednie rezerwacje połączone na
              żywo z recepcją.
            </p>
          </div>

          {/* Floating live availability search bar */}
          <div
            style={{ animationDelay: "180ms" }}
            className="animate-hero-rise rounded-[10px] bg-white/95 backdrop-blur-md p-4 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.28)] max-w-[940px]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-[12px] font-medium text-[#57534e] mb-1">
                  Zameldowanie
                </label>
                <CustomDatePicker
                  ariaLabel="Data zameldowania"
                  value={checkIn}
                  minDate={todayMin}
                  rangeStart={checkIn}
                  rangeEnd={checkOut}
                  direction="up"
                  onChange={(next) => {
                    setCheckIn(next);
                    if (checkOut <= next) {
                      setCheckOut(addDays(next, 1));
                    }
                  }}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#57534e] mb-1">
                  Wymeldowanie
                </label>
                <CustomDatePicker
                  ariaLabel="Data wymeldowania"
                  value={checkOut}
                  minDate={addDays(checkIn, 1)}
                  rangeStart={checkIn}
                  rangeEnd={checkOut}
                  direction="up"
                  onChange={(next) => setCheckOut(next)}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#57534e] mb-1">
                  Goście
                </label>
                <CustomSelect
                  ariaLabel="Liczba gości"
                  value={String(guestsCount)}
                  direction="up"
                  onChange={(val) => setGuestsCount(Number(val))}
                  options={[
                    { value: "1", label: "1 osoba" },
                    { value: "2", label: "2 osoby" },
                    { value: "3", label: "3 osoby" },
                    { value: "4", label: "4 osoby" },
                  ]}
                />
              </div>
              <button
                type="button"
                onClick={() => scrollToBooking({ mode: "stay" })}
                className="h-11 w-full rounded-[6px] bg-[#1b3b36] px-5 text-[14px] font-medium text-white hover:bg-[#132c28] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
              >
                Sprawdź dostępność
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* O hotelu */}
      <section id="o-hotelu" className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-[36px] sm:text-[48px] font-normal leading-[1.08] tracking-[-0.02em] text-[#1c1917]">
              Kameralny odpoczynek na skraju lasu
            </h2>
            <p className="text-[15px] leading-relaxed text-[#57534e]">
              Hotel Świerkowa Grań powstał z myślą o gościach, którzy szukają
              prawdziwego spokoju bez pośpiechu wielkich obiektów. Naturalne
              drewno, len, ciepły kamień i widok na tatrzańskie szczyty tworzą
              miejsce, do którego chce się wracać o każdej porze roku.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-3 text-[13px] text-[#1c1917]">
              <div className="flex items-center gap-2.5">
                <Mountain className="h-4 w-4 text-[#9e7c4e]" strokeWidth={1.5} />
                Blisko szlaków TPN
              </div>
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#9e7c4e]" strokeWidth={1.5} />
                Prywatna strefa SPA
              </div>
              <div className="flex items-center gap-2.5">
                <Coffee className="h-4 w-4 text-[#9e7c4e]" strokeWidth={1.5} />
                Śniadania rzemieślnicze
              </div>
              <div className="flex items-center gap-2.5">
                <Wifi className="h-4 w-4 text-[#9e7c4e]" strokeWidth={1.5} />
                Szybkie Wi-Fi i parking
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={100} className="lg:col-span-7 grid grid-cols-2 gap-4">
            <div className="overflow-hidden rounded-[8px] aspect-[3/4] mt-8 bg-[#e2ded3]">
              <img
                src={HOTEL_PHOTOS.lobby}
                alt="Wnętrza hotelu Świerkowa Grań"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-[8px] aspect-[3/4] bg-[#e2ded3]">
              <img
                src={HOTEL_PHOTOS.fireplace}
                alt="Strefa wypoczynkowa hotelu"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pokoje i apartamenty */}
      <section id="pokoje" className="py-20 sm:py-28 bg-[#eeebe3]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <Reveal className="max-w-[600px] mb-12">
            <h2 className="font-serif text-[36px] sm:text-[48px] font-normal leading-[1.08] tracking-[-0.02em] text-[#1c1917]">
              Pokoje i apartamenty
            </h2>
            <p className="mt-2.5 text-[15px] text-[#57534e]">
              Ceny i dostępność pobierane bezpośrednio z recepcji. Wybierz pokój,
              aby zobaczyć zdjęcia wnętrza i pełne wyposażenie.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {roomServices.map((room, idx) => (
              <Reveal key={room.id} delayMs={idx * 70} className="flex">
                <article className="group overflow-hidden rounded-[10px] bg-white border border-black/[0.06] flex flex-col w-full shadow-[0_10px_30px_-18px_rgba(28,25,23,0.12)]">
                  <button
                    type="button"
                    onClick={() => setDetailRoom(room)}
                    className="aspect-[4/3] w-full overflow-hidden bg-[#e2ded3] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3b36] focus-visible:ring-inset"
                    aria-label={`Zobacz szczegóły: ${room.name}`}
                  >
                    <img
                      src={roomPhotoForService(room.name)}
                      alt={room.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                  </button>
                  <div className="p-6 flex flex-1 flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[12px] text-[#78716c] mb-1.5">
                        <span>{room.category}</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
                          do {room.capacity} os.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDetailRoom(room)}
                        className="text-left cursor-pointer hover:text-[#1b3b36] transition-colors"
                      >
                        <h3 className="font-serif text-[26px] leading-tight text-[#1c1917]">
                          {room.name}
                        </h3>
                      </button>
                      <p className="mt-2.5 text-[14px] leading-relaxed text-[#57534e]">
                        {room.description}
                      </p>
                    </div>
                    <div className="flex items-end justify-between gap-3 border-t border-black/[0.08] pt-4">
                      <div>
                        <span className="text-[12px] text-[#78716c] block">
                          Cena za dobę
                        </span>
                        <div className="text-[20px] font-medium text-[#1c1917] tabular-nums">
                          {formatPLN(room.priceCents)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailRoom(room)}
                          className="h-9 rounded-[5px] border border-black/[0.14] px-3 text-[13px] font-medium text-[#1c1917] hover:bg-[#f7f5f0] transition-colors cursor-pointer"
                        >
                          Szczegóły
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            scrollToBooking({ serviceId: room.id, mode: "stay" })
                          }
                          className="h-9 rounded-[5px] bg-[#1b3b36] px-4 text-[13px] font-medium text-white hover:bg-[#132c28] transition-[background-color,transform] duration-150 active:scale-[0.97] cursor-pointer"
                        >
                          Rezerwuj
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pakiety pobytowe */}
      <section id="pakiety" className="py-20 sm:py-28 bg-[#f7f5f0]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="max-w-[600px]">
              <h2 className="font-serif text-[36px] sm:text-[48px] font-normal leading-[1.08] tracking-[-0.02em] text-[#1c1917]">
                Pakiety pobytowe
              </h2>
              <p className="mt-2.5 text-[15px] text-[#57534e]">
                Gotowe propozycje na weekendowy wyjazd, rodzinny odpoczynek lub
                kilkudniową regenerację po górskich szlakach.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STAY_PACKAGES.map((pkg, idx) => (
              <Reveal key={pkg.id} delayMs={idx * 70} className="flex">
                <article className="flex w-full flex-col justify-between overflow-hidden rounded-[10px] border border-black/[0.08] bg-white">
                  <div>
                    <div className="aspect-[16/10] overflow-hidden bg-[#e2ded3]">
                      <img
                        src={pkg.image}
                        alt={pkg.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105"
                      />
                    </div>
                    <div className="p-6 space-y-4">
                      <div>
                        <p className="text-[12px] text-[#9e7c4e] font-medium tabular-nums">
                          {pkg.durationLabel}
                        </p>
                        <h3 className="mt-1 font-serif text-[27px] leading-tight text-[#1c1917]">
                          {pkg.title}
                        </h3>
                        <p className="mt-2 text-[14px] leading-relaxed text-[#57534e]">
                          {pkg.summary}
                        </p>
                      </div>
                      <ul className="space-y-1.5 text-[13px] text-[#57534e] border-t border-black/[0.07] pt-4">
                        {pkg.inclusions.map((inc) => (
                          <li key={inc} className="flex items-start gap-2">
                            <Check
                              className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#1b3b36]"
                              strokeWidth={2}
                            />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-1">
                    <button
                      type="button"
                      onClick={() => selectPackage(pkg)}
                      className="h-10 w-full rounded-[6px] border border-[#1b3b36]/25 text-[13px] font-medium text-[#1b3b36] transition-colors hover:bg-[#1b3b36] hover:text-white cursor-pointer"
                    >
                      Wybierz pakiet i sprawdź termin
                    </button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Wellness & SPA */}
      <section id="spa" className="py-20 sm:py-28 bg-[#eeebe3]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="overflow-hidden rounded-[8px] aspect-[4/5] bg-[#e2ded3]">
              <img
                src={HOTEL_PHOTOS.spaPool}
                alt="Strefa SPA i basen"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-[8px] aspect-[4/5] sm:mt-10 bg-[#e2ded3]">
              <img
                src={HOTEL_PHOTOS.sauna}
                alt="Sauna i relaks"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
          <Reveal delayMs={90} className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-[36px] sm:text-[48px] font-normal leading-[1.08] tracking-[-0.02em] text-[#1c1917]">
              Prywatna strefa ciszy po górskich wędrówkach
            </h2>
            <p className="text-[15px] leading-relaxed text-[#57534e]">
              Zarezerwuj 90-minutową sesję na wyłączność: sauna fińska, jacuzzi z
              hydromasażem, napary ziołowe z Podhala i regenerujące masaże.
            </p>
            <ul className="space-y-2.5 text-[14px] text-[#1c1917] pt-1">
              <li>— Sauna sucha i łaźnia parowa na wyłączność</li>
              <li>— Strefa relaksu z widokiem na świerkowy ogród</li>
              <li>— Zabiegi i masaże po wcześniejszej rezerwacji</li>
            </ul>
            {spaAvailable && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => scrollToBooking({ mode: "spa" })}
                  className="inline-flex h-11 items-center justify-center rounded-[6px] bg-[#1b3b36] px-5 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#132c28] active:scale-[0.98] cursor-pointer"
                >
                  Zarezerwuj sesję SPA
                </button>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Restauracja */}
      <section id="restauracja" className="py-20 sm:py-28 bg-[#1b3b36] text-[#f7f5f0]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-[36px] sm:text-[48px] font-normal leading-[1.08] tracking-[-0.02em]">
              Sezonowe smaki Podhala w nowoczesnej formie
            </h2>
            <p className="text-[15px] leading-relaxed text-[#f7f5f0]/80">
              Każdego ranka serwujemy świeże pieczywo na zakwasie, sery od
              lokalnych gospodarzy i aromatyczną kawę. Wieczorem zapraszamy na
              kolacje degustacyjne z wyborem win naturalnych.
            </p>
            <div className="border-t border-white/15 pt-5 space-y-1.5 text-[14px] text-[#f7f5f0]/85 tabular-nums">
              <div>Śniadania: 07:30 – 10:30</div>
              <div>Restauracja: 13:00 – 22:00</div>
            </div>
          </Reveal>
          <Reveal delayMs={90} className="lg:col-span-7 grid grid-cols-2 gap-4">
            <div className="overflow-hidden rounded-[8px] aspect-[4/3] col-span-2 bg-white/10">
              <img
                src={HOTEL_PHOTOS.dining}
                alt="Restauracja w Hotelu Świerkowa Grań"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-[8px] aspect-[4/3] bg-white/10">
              <img
                src={HOTEL_PHOTOS.breakfast}
                alt="Śniadania rzemieślnicze"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-[8px] aspect-[4/3] bg-white/10">
              <img
                src={HOTEL_PHOTOS.coffee}
                alt="Kawa poranna"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Galeria z Lightboxem */}
      <GallerySection />

      {/* Live 2-way CRM booking section */}
      <LiveBookingSection
        services={services}
        mode={bookingMode}
        onChangeMode={setBookingMode}
        selectedServiceId={selectedServiceId}
        onSelectService={setSelectedServiceId}
        checkIn={checkIn}
        checkOut={checkOut}
        guestsCount={guestsCount}
        onChangeCheckIn={setCheckIn}
        onChangeCheckOut={setCheckOut}
        onChangeGuests={setGuestsCount}
        prefillNote={prefillNote}
        onClearPrefillNote={clearPrefillNote}
        checkInTime={org?.checkInTime ?? "15:00"}
        checkOutTime={org?.checkOutTime ?? "11:00"}
        crmConnected={Boolean(initialConfig)}
      />

      {/* Footer */}
      <footer id="kontakt" className="border-t border-black/[0.1] bg-[#eeebe3] py-14">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-[14px] text-[#57534e]">
          <div>
            <div className="font-serif text-[26px] text-[#1c1917]">
              Hotel Świerkowa Grań
            </div>
            <p className="mt-2 max-w-[300px] leading-relaxed">
              Kameralny hotel butikowy w Zakopanem. Rezerwacje zintegrowane na
              żywo z systemem DesignStron CRM.
            </p>
          </div>
          <div className="space-y-2">
            <div className="font-medium text-[#1c1917] mb-2">Kontakt</div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#9e7c4e]" strokeWidth={1.5} />
              {org?.address || "ul. Cichego Lasu 14"},{" "}
              {org?.city || "Zakopane"}
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              <Phone className="h-4 w-4 text-[#9e7c4e]" strokeWidth={1.5} />
              {org?.phone || "+48 18 000 00 14"}
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#9e7c4e]" strokeWidth={1.5} />
              {org?.email || "recepcja@swierkowa-gran.demo"}
            </div>
          </div>
          <div className="space-y-2">
            <div className="font-medium text-[#1c1917] mb-2">Nawigacja</div>
            <div className="grid grid-cols-2 gap-1.5">
              {navLinks.map((l) => (
                <a key={l.href} href={l.href} className="hover:text-[#1c1917] transition-colors">
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 mt-10 pt-6 border-t border-black/[0.08] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#78716c]">
          <span>© 2026 Hotel Świerkowa Grań · Strona demo</span>
          <div className="flex flex-wrap items-center gap-5">
            <span>
              {initialConfig
                ? "Połączono z DesignStron CRM"
                : "Tryb podglądu — połącz z DesignStron CRM"}
            </span>
            <a
              href="https://designstron.pl"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1c1917] hover:text-[#1b3b36] transition-colors font-medium"
            >
              Realizacja: DesignStron.pl ↗
            </a>
          </div>
        </div>
      </footer>

      <RoomDetailModal
        room={detailRoom}
        checkInTime={org?.checkInTime ?? "15:00"}
        checkOutTime={org?.checkOutTime ?? "11:00"}
        onClose={() => setDetailRoom(null)}
        onBook={(roomId) => scrollToBooking({ serviceId: roomId, mode: "stay" })}
      />
    </div>
  );
}
