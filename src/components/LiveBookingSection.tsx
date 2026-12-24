"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  CRM_BASE_URL,
  CRM_ORG_SLUG,
  addDays,
  formatDateInput,
  formatNights,
  formatPLN,
  formatShortDate,
  formatTimeFromIso,
  type CrmService,
  type HotelAvailabilityResponse,
  type SpaAvailabilityResponse,
} from "@/lib/crm";
import { CustomCheckbox, CustomSelect, GuestStepper } from "./CustomControls";
import { CustomDatePicker } from "./CustomDatePicker";

export type BookingMode = "stay" | "spa";

export function LiveBookingSection({
  services,
  mode,
  onChangeMode,
  selectedServiceId,
  onSelectService,
  checkIn,
  checkOut,
  guestsCount,
  onChangeCheckIn,
  onChangeCheckOut,
  onChangeGuests,
  prefillNote,
  onClearPrefillNote,
  checkInTime = "15:00",
  checkOutTime = "11:00",
  crmConnected,
}: {
  services: CrmService[];
  mode: BookingMode;
  onChangeMode: (m: BookingMode) => void;
  selectedServiceId: string;
  onSelectService: (id: string) => void;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  onChangeCheckIn: (v: string) => void;
  onChangeCheckOut: (v: string) => void;
  onChangeGuests: (v: number) => void;
  prefillNote: string;
  onClearPrefillNote: () => void;
  checkInTime?: string;
  checkOutTime?: string;
  crmConnected: boolean;
}) {
  const roomServices = services.filter((s) => s.durationMinutes >= 1440);
  const spaServices = services.filter((s) => s.durationMinutes < 1440);
  const activeRoom =
    roomServices.find((s) => s.id === selectedServiceId) ?? roomServices[0];
  const activeSpa = spaServices[0];

  const [avail, setAvail] = useState<HotelAvailabilityResponse | null>(null);
  const [checkingRoom, setCheckingRoom] = useState(false);

  const [spaDate, setSpaDate] = useState(() => addDays(formatDateInput(new Date()), 1));
  const [spaAvail, setSpaAvail] = useState<SpaAvailabilityResponse | null>(null);
  const [checkingSpa, setCheckingSpa] = useState(false);
  const [selectedSlotStart, setSelectedSlotStart] = useState<string>("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [breakfast, setBreakfast] = useState(true);
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    mode: BookingMode;
    refCode: string;
    serviceName: string;
    summaryLine: string;
    priceCents: number;
    depositCents: number;
  } | null>(null);

  useEffect(() => {
    if (prefillNote) {
      setNotes(prefillNote);
      onClearPrefillNote();
    }
  }, [prefillNote, onClearPrefillNote]);

  // Room availability with AbortController
  useEffect(() => {
    if (mode !== "stay" || !activeRoom || !checkIn || !checkOut || checkOut <= checkIn) {
      setAvail(null);
      return;
    }
    const controller = new AbortController();
    setCheckingRoom(true);
    fetch(
      `${CRM_BASE_URL}/api/public/${CRM_ORG_SLUG}/availability?serviceId=${encodeURIComponent(
        activeRoom.id
      )}&checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(
        checkOut
      )}`,
      { cache: "no-store", signal: controller.signal }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!json) return;
        setAvail(json as HotelAvailabilityResponse);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setAvail(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCheckingRoom(false);
      });
    return () => controller.abort();
  }, [mode, activeRoom, checkIn, checkOut]);

  // SPA availability with AbortController
  useEffect(() => {
    if (mode !== "spa" || !activeSpa || !spaDate) {
      setSpaAvail(null);
      return;
    }
    const controller = new AbortController();
    setCheckingSpa(true);
    fetch(
      `${CRM_BASE_URL}/api/public/${CRM_ORG_SLUG}/availability?serviceId=${encodeURIComponent(
        activeSpa.id
      )}&date=${encodeURIComponent(spaDate)}`,
      { cache: "no-store", signal: controller.signal }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!json) return;
        const parsed = json as SpaAvailabilityResponse;
        setSpaAvail(parsed);
        const stillValid = parsed.slots.some(
          (s) => s.startAt === selectedSlotStart && s.freeCount > 0
        );
        if (!stillValid) {
          const firstFree = parsed.slots.find((s) => s.freeCount > 0);
          setSelectedSlotStart(firstFree?.startAt ?? "");
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setSpaAvail(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCheckingSpa(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, activeSpa?.id, spaDate]);

  const localNights = Math.max(
    1,
    Math.round(
      (new Date(checkOut + "T12:00:00").getTime() -
        new Date(checkIn + "T12:00:00").getTime()) /
        86400000
    )
  );

  const selectedSpaSlot = spaAvail?.slots.find((s) => s.startAt === selectedSlotStart);
  const displayPrice =
    mode === "spa"
      ? activeSpa?.priceCents ?? 0
      : avail?.totalPriceCents ?? localNights * (activeRoom?.priceCents ?? 0);
  const displayDeposit =
    mode === "spa"
      ? activeSpa?.depositCents ?? 0
      : avail?.depositCents ?? localNights * (activeRoom?.depositCents ?? 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "stay") {
      if (!activeRoom) return;
      if (checkOut <= checkIn) {
        toast.error("Data wymeldowania musi być późniejsza niż zameldowania.");
        return;
      }
    } else {
      if (!activeSpa || !selectedSpaSlot) {
        toast.error("Wybierz wolną godzinę sesji SPA.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload =
        mode === "stay" && activeRoom
          ? {
              serviceId: activeRoom.id,
              checkIn,
              checkOut,
              fullName: fullName.trim(),
              phone: phone.trim(),
              email: email.trim(),
              notes: notes.trim(),
              website,
              customFields: {
                guestsCount,
                breakfast,
              },
            }
          : {
              serviceId: activeSpa!.id,
              startAt: selectedSpaSlot!.startAt,
              fullName: fullName.trim(),
              phone: phone.trim(),
              email: email.trim(),
              notes: notes.trim(),
              website,
              customFields: {
                guestsCount,
              },
            };

      const res = await fetch(`${CRM_BASE_URL}/api/public/${CRM_ORG_SLUG}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Nie udało się zapisać rezerwacji.");
        return;
      }

      const summaryLine =
        mode === "stay"
          ? `${formatShortDate(checkIn)} – ${formatShortDate(checkOut)} (${formatNights(
              avail?.nights ?? localNights
            )})`
          : `${formatShortDate(spaDate)} · ${formatTimeFromIso(
              selectedSpaSlot!.startAt
            )} – ${formatTimeFromIso(selectedSpaSlot!.endAt)}`;

      setConfirmed({
        mode,
        refCode: data.refCode,
        serviceName:
          data.serviceName ??
          (mode === "stay" ? activeRoom?.name ?? "" : activeSpa?.name ?? ""),
        summaryLine,
        priceCents: data.priceCents ?? displayPrice,
        depositCents: data.depositCents ?? displayDeposit,
      });
      toast.success(`Rezerwacja #${data.refCode} zapisana w recepcji.`);
    } catch {
      toast.error("Brak połączenia z systemem rezerwacji CRM.");
    } finally {
      setSubmitting(false);
    }
  };

  const todayMin = formatDateInput(new Date());
  const overCapacity =
    mode === "stay" && activeRoom && guestsCount > activeRoom.capacity;

  const isSubmitDisabled =
    submitting ||
    (mode === "stay"
      ? Boolean(avail?.closureReason) || (avail !== null && avail.freeCount === 0)
      : Boolean(spaAvail?.closureReason) || !selectedSpaSlot);

  return (
    <section id="rezerwacja" className="py-20 sm:py-28 bg-[#f7f5f0]">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left copy */}
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-[36px] sm:text-[46px] font-normal leading-[1.08] tracking-[-0.02em] text-[#1c1917]">
              Zarezerwuj swój pobyt lub sesję SPA
            </h2>
            <p className="text-[15px] leading-relaxed text-[#57534e]">
              Kalendarz dostępności jest połączony na żywo z recepcją DesignStron
              CRM. Po wysłaniu zgłoszenia wybrany termin natychmiast blokuje się
              w grafiku.
            </p>

            <div className="border-t border-black/[0.1] pt-5 space-y-2.5 text-[14px] text-[#57534e]">
              <div className="flex items-center justify-between">
                <span>Zameldowanie</span>
                <span className="font-medium text-[#1c1917] tabular-nums">
                  od {checkInTime}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Wymeldowanie</span>
                <span className="font-medium text-[#1c1917] tabular-nums">
                  do {checkOutTime}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Prywatna strefa SPA</span>
                <span className="font-medium text-[#1c1917] tabular-nums">
                  08:00 – 21:30 · 90 min
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Połączenie z CRM</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1b3b36]">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      crmConnected ? "bg-[#16a34a]" : "bg-[#9e7c4e]"
                    }`}
                  />
                  {crmConnected ? "Połączono na żywo" : "Tryb podglądu"}
                </span>
              </div>
            </div>
          </div>

          {/* Right booking form */}
          <div className="lg:col-span-7">
            <div className="rounded-[12px] border border-black/[0.08] bg-white p-6 sm:p-8 shadow-[0_14px_40px_-16px_rgba(28,25,23,0.12),0_0_0_1px_rgba(28,25,23,0.03)]">
              {confirmed ? (
                <div className="py-6 text-center space-y-5 animate-modal-in">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e6efed] text-[#1b3b36]">
                    <Check className="h-6 w-6" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="font-serif text-[30px] text-[#1c1917]">
                      Dziękujemy za rezerwację
                    </h3>
                    <p className="mt-1 text-[14px] text-[#57534e]">
                      Numer referencyjny:{" "}
                      <span className="font-mono font-semibold text-[#1c1917]">
                        #{confirmed.refCode}
                      </span>
                    </p>
                  </div>
                  <div className="mx-auto max-w-[420px] rounded-[8px] border border-black/[0.08] bg-[#f7f5f0] p-4 text-left text-[13px] space-y-1.5">
                    <div className="flex items-center gap-2 font-medium text-[#1c1917] tabular-nums">
                      {confirmed.mode === "stay" ? (
                        <Calendar className="h-4 w-4 text-[#9e7c4e]" strokeWidth={1.5} />
                      ) : (
                        <Clock className="h-4 w-4 text-[#9e7c4e]" strokeWidth={1.5} />
                      )}
                      {confirmed.summaryLine}
                    </div>
                    <div className="text-[#57534e]">{confirmed.serviceName}</div>
                    <div className="text-[#1c1917] font-medium tabular-nums">
                      Łącznie: {formatPLN(confirmed.priceCents)}
                      {confirmed.depositCents > 0
                        ? ` (zadatek ${formatPLN(confirmed.depositCents)})`
                        : ""}
                    </div>
                  </div>
                  <p className="text-[12px] text-[#78716c]">
                    Rezerwacja pojawiła się już w panelu recepcji (Grafik pokoi).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmed(null);
                      setFullName("");
                      setPhone("");
                      setEmail("");
                      setNotes("");
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-[6px] border border-black/[0.15] px-5 text-[13px] font-medium text-[#1c1917] hover:bg-[#f7f5f0] transition-colors cursor-pointer"
                  >
                    Zarezerwuj kolejny termin
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Honeypot field */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    aria-hidden="true"
                    className="sr-only"
                  />

                  {/* Mode switcher */}
                  {activeSpa && (
                    <div
                      role="tablist"
                      aria-label="Rodzaj rezerwacji"
                      className="grid grid-cols-2 rounded-[8px] bg-[#f7f5f0] p-1 border border-black/[0.06]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "stay"}
                        onClick={() => onChangeMode("stay")}
                        className={`flex h-9 items-center justify-center gap-2 rounded-[6px] text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
                          mode === "stay"
                            ? "bg-white text-[#1c1917] shadow-[0_1px_2px_rgba(28,25,23,0.08)]"
                            : "text-[#78716c] hover:text-[#1c1917]"
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Nocleg
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "spa"}
                        onClick={() => onChangeMode("spa")}
                        className={`flex h-9 items-center justify-center gap-2 rounded-[6px] text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
                          mode === "spa"
                            ? "bg-white text-[#1c1917] shadow-[0_1px_2px_rgba(28,25,23,0.08)]"
                            : "text-[#78716c] hover:text-[#1c1917]"
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Strefa SPA
                      </button>
                    </div>
                  )}

                  {mode === "stay" ? (
                    <>
                      <div>
                        <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                          Wybierz pokój lub apartament
                        </label>
                        <CustomSelect
                          ariaLabel="Wybierz pokój lub apartament"
                          value={activeRoom?.id ?? ""}
                          onChange={(val) => onSelectService(val)}
                          options={roomServices.map((s) => ({
                            value: s.id,
                            label: s.name,
                            meta: `${formatPLN(s.priceCents)} / doba · do ${s.capacity} os.`,
                          }))}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                            Zameldowanie
                          </label>
                          <CustomDatePicker
                            ariaLabel="Data zameldowania"
                            value={checkIn}
                            minDate={todayMin}
                            rangeStart={checkIn}
                            rangeEnd={checkOut}
                            onChange={(next) => {
                              onChangeCheckIn(next);
                              if (checkOut <= next) {
                                onChangeCheckOut(addDays(next, 1));
                              }
                            }}
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                            Wymeldowanie
                          </label>
                          <CustomDatePicker
                            ariaLabel="Data wymeldowania"
                            value={checkOut}
                            minDate={addDays(checkIn, 1)}
                            rangeStart={checkIn}
                            rangeEnd={checkOut}
                            align="right"
                            onChange={(next) => onChangeCheckOut(next)}
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                            Liczba gości
                          </label>
                          <GuestStepper
                            value={guestsCount}
                            onChange={onChangeGuests}
                            min={1}
                            max={6}
                          />
                        </div>
                      </div>

                      {overCapacity && activeRoom && (
                        <p className="text-[12px] text-[#9a3412] flex items-center gap-1.5">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          Wybrany pokój mieści komfortowo do {activeRoom.capacity} os. —
                          możesz wybrać Apartament Rodzinny (do 4 os.) lub dodać uwagę dla
                          recepcji.
                        </p>
                      )}

                      {/* Live CRM availability banner */}
                      <div className="rounded-[8px] border border-black/[0.08] bg-[#f7f5f0] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-[13px]">
                          {checkingRoom ? (
                            <span className="text-[#57534e]">
                              Sprawdzanie dostępności w recepcji...
                            </span>
                          ) : avail?.closureReason ? (
                            <>
                              <AlertCircle className="h-4 w-4 text-[#9a3412] shrink-0" />
                              <span className="text-[#9a3412]">{avail.closureReason}</span>
                            </>
                          ) : avail && avail.freeCount === 0 ? (
                            <>
                              <AlertCircle className="h-4 w-4 text-[#991b1b] shrink-0" />
                              <span className="text-[#991b1b] font-medium">
                                Brak wolnych pokoi w tym terminie
                              </span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-[#1b3b36] shrink-0" />
                              <span className="text-[#1c1917] font-medium tabular-nums">
                                {avail
                                  ? `Dostępne pokoje: ${avail.freeCount}`
                                  : "Wybrany termin"}
                                {" · "}
                                {formatNights(avail?.nights ?? localNights)}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-[18px] font-medium text-[#1c1917] tabular-nums">
                            {formatPLN(displayPrice)}
                          </span>
                          {displayDeposit > 0 && (
                            <span className="block text-[11px] text-[#57534e] tabular-nums">
                              Zadatek: {formatPLN(displayDeposit)}
                            </span>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="rounded-[8px] bg-[#f7f5f0] border border-black/[0.06] px-4 py-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[14px] font-medium text-[#1c1917]">
                            {activeSpa?.name}
                          </div>
                          <div className="text-[12px] text-[#57534e]">
                            {activeSpa?.durationMinutes ?? 90} min na wyłączność · do{" "}
                            {activeSpa?.capacity ?? 4} os.
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[18px] font-medium text-[#1c1917] tabular-nums">
                            {formatPLN(displayPrice)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                            Data sesji
                          </label>
                          <CustomDatePicker
                            ariaLabel="Data sesji SPA"
                            value={spaDate}
                            minDate={todayMin}
                            onChange={setSpaDate}
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                            Liczba gości
                          </label>
                          <GuestStepper
                            value={Math.min(guestsCount, activeSpa?.capacity ?? 4)}
                            onChange={onChangeGuests}
                            min={1}
                            max={activeSpa?.capacity ?? 4}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[12px] font-medium text-[#57534e] mb-2">
                          Wybierz godzinę rozpoczęcia
                        </label>
                        {checkingSpa ? (
                          <p className="text-[13px] text-[#78716c] py-3">
                            Pobieranie wolnych godzin z recepcji...
                          </p>
                        ) : spaAvail?.closureReason ? (
                          <div className="rounded-[8px] border border-[#9a3412]/20 bg-[#fff7ed] px-4 py-3 text-[13px] text-[#9a3412] flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{spaAvail.closureReason}</span>
                          </div>
                        ) : !spaAvail || spaAvail.slots.length === 0 ? (
                          <p className="text-[13px] text-[#78716c] py-2">
                            Brak wolnych terminów tego dnia — wybierz inną datę.
                          </p>
                        ) : (
                          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                            {spaAvail.slots.map((slot) => {
                              const isSelected = slot.startAt === selectedSlotStart;
                              const disabled = slot.freeCount === 0;
                              return (
                                <button
                                  key={slot.startAt}
                                  type="button"
                                  disabled={disabled}
                                  onClick={() => setSelectedSlotStart(slot.startAt)}
                                  className={`h-9 rounded-[6px] border text-[13px] tabular-nums transition-[background-color,border-color,color] duration-150 ${
                                    disabled
                                      ? "border-black/[0.06] bg-[#f7f5f0] text-[#a8a29e] line-through cursor-not-allowed"
                                      : isSelected
                                      ? "border-[#1b3b36] bg-[#1b3b36] text-white font-medium cursor-pointer"
                                      : "border-black/[0.12] bg-white text-[#1c1917] hover:border-[#1b3b36]/50 cursor-pointer"
                                  }`}
                                >
                                  {slot.time}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                        Imię i nazwisko *
                      </label>
                      <input
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="h-11 w-full rounded-[6px] border border-black/[0.14] bg-white px-3.5 text-[14px] text-[#1c1917] transition-colors hover:border-black/[0.28] focus:border-[#1b3b36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3b36]/20"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                        Telefon *
                      </label>
                      <input
                        required
                        autoComplete="tel"
                        placeholder="+48 ..."
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="h-11 w-full rounded-[6px] border border-black/[0.14] bg-white px-3.5 text-[14px] text-[#1c1917] transition-colors hover:border-black/[0.28] focus:border-[#1b3b36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3b36]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                      Adres e-mail
                    </label>
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 w-full rounded-[6px] border border-black/[0.14] bg-white px-3.5 text-[14px] text-[#1c1917] transition-colors hover:border-black/[0.28] focus:border-[#1b3b36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3b36]/20"
                    />
                  </div>

                  {mode === "stay" && (
                    <CustomCheckbox
                      checked={breakfast}
                      onChange={setBreakfast}
                      label="Śniadanie rzemieślnicze w cenie pobytu"
                    />
                  )}

                  <div>
                    <label className="block text-[12px] font-medium text-[#57534e] mb-1.5">
                      Uwagi lub życzenia specjalne
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Np. późny przyjazd, łóżeczko dziecięce, alergie..."
                      className="w-full rounded-[6px] border border-black/[0.14] bg-white px-3.5 py-2.5 text-[14px] text-[#1c1917] transition-colors hover:border-black/[0.28] focus:border-[#1b3b36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3b36]/20"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitDisabled}
                    className="h-12 w-full rounded-[6px] bg-[#1b3b36] text-[14px] font-medium text-white transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#132c28] active:scale-[0.985] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {submitting
                      ? "Zapisywanie rezerwacji..."
                      : mode === "stay"
                      ? `Zarezerwuj pobyt · ${formatPLN(displayPrice)}`
                      : `Zarezerwuj sesję SPA · ${formatPLN(displayPrice)}`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
