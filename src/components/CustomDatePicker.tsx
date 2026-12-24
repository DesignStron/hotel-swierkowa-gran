"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { formatDateInput, formatTriggerDate } from "@/lib/crm";

const MONTHS_PL = [
  "Styczeń",
  "Luty",
  "Marzec",
  "Kwiecień",
  "Maj",
  "Czerwiec",
  "Lipiec",
  "Sierpień",
  "Wrzesień",
  "Październik",
  "Listopad",
  "Grudzień",
];

const WEEKDAYS_PL = ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"];

function parseYmd(str: string): Date {
  const parts = str.split("-").map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
}

export function CustomDatePicker({
  value,
  onChange,
  minDate,
  rangeStart,
  rangeEnd,
  ariaLabel,
  align = "left",
  direction = "down",
}: {
  value: string;
  onChange: (nextDate: string) => void;
  minDate?: string;
  rangeStart?: string;
  rangeEnd?: string;
  ariaLabel: string;
  align?: "left" | "right";
  direction?: "down" | "up";
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const mobileDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const initialMonth = useMemo(() => {
    const d = parseYmd(value || minDate || formatDateInput(new Date()));
    return { year: d.getFullYear(), month: d.getMonth() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, value]);

  const [viewYear, setViewYear] = useState(initialMonth.year);
  const [viewMonth, setViewMonth] = useState(initialMonth.month);

  useEffect(() => {
    if (open) {
      setViewYear(initialMonth.year);
      setViewMonth(initialMonth.month);
    }
  }, [open, initialMonth.year, initialMonth.month]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (mobileDialogRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const todayStr = formatDateInput(new Date());
  const effectiveMin = minDate || todayStr;
  const minParsed = parseYmd(effectiveMin);
  const canGoPrev =
    viewYear > minParsed.getFullYear() ||
    (viewYear === minParsed.getFullYear() && viewMonth > minParsed.getMonth());

  const cells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1, 12, 0, 0);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const out: ({ ymd: string; day: number } | null)[] = [];
    for (let i = 0; i < startOffset; i++) out.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const ymd = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(
        d
      ).padStart(2, "0")}`;
      out.push({ ymd, day: d });
    }
    return out;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarBody = (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2 pb-3">
        <button
          type="button"
          onClick={prevMonth}
          disabled={!canGoPrev}
          aria-label="Poprzedni miesiąc"
          className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[#1c1917] transition-colors hover:bg-[#f7f5f0] disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
        </button>
        <div className="text-[14px] font-medium text-[#1c1917] select-none">
          {MONTHS_PL[viewMonth]} {viewYear}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Następny miesiąc"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[#1c1917] transition-colors hover:bg-[#f7f5f0] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Zamknij kalendarz"
            className="flex sm:hidden h-8 w-8 items-center justify-center rounded-[6px] text-[#78716c] hover:bg-[#f7f5f0] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center text-[11px] font-medium text-[#78716c] pb-1.5">
        {WEEKDAYS_PL.map((wd) => (
          <span key={wd}>{wd}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {cells.map((cell, idx) => {
          if (!cell) return <span key={`empty-${idx}`} />;
          const disabled = cell.ymd < effectiveMin;
          const isValue = cell.ymd === value;
          const isRangeStart = Boolean(rangeStart && cell.ymd === rangeStart);
          const isRangeEnd = Boolean(rangeEnd && cell.ymd === rangeEnd);
          const isEndpoint = isValue || isRangeStart || isRangeEnd;
          const inRange = Boolean(
            rangeStart &&
              rangeEnd &&
              rangeEnd > rangeStart &&
              cell.ymd > rangeStart &&
              cell.ymd < rangeEnd
          );
          const isToday = cell.ymd === todayStr;

          return (
            <button
              key={cell.ymd}
              type="button"
              disabled={disabled}
              onClick={() => {
                onChange(cell.ymd);
                setOpen(false);
              }}
              aria-label={formatTriggerDate(cell.ymd)}
              aria-pressed={isValue}
              className={`relative mx-auto flex h-9 w-9 items-center justify-center text-[13px] tabular-nums transition-colors duration-100 ${
                disabled
                  ? "text-[#a8a29e]/50 cursor-not-allowed"
                  : isEndpoint
                  ? "rounded-[6px] bg-[#1b3b36] text-white font-medium cursor-pointer"
                  : inRange
                  ? "rounded-[4px] bg-[#eef3f1] text-[#1b3b36] hover:bg-[#dfeae6] cursor-pointer"
                  : "rounded-[6px] text-[#1c1917] hover:bg-[#f7f5f0] cursor-pointer"
              } ${isToday && !isEndpoint ? "ring-1 ring-[#9e7c4e]/60" : ""}`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      {rangeStart && rangeEnd && rangeEnd > rangeStart && (
        <div className="mt-3 pt-2.5 border-t border-black/[0.07] flex items-center justify-between text-[12px] text-[#57534e] tabular-nums">
          <span>Wybrany zakres</span>
          <span className="font-medium text-[#1c1917]">
            {formatTriggerDate(rangeStart).replace(/\s\d{4}$/, "")} –{" "}
            {formatTriggerDate(rangeEnd).replace(/\s\d{4}$/, "")}
          </span>
        </div>
      )}
    </div>
  );

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-[6px] border bg-white px-3.5 text-left text-[14px] text-[#1c1917] transition-[border-color,box-shadow] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3b36]/25 ${
          open ? "border-[#1b3b36]" : "border-black/[0.14] hover:border-black/[0.28]"
        }`}
      >
        <span className="truncate tabular-nums">
          {value ? formatTriggerDate(value) : "Wybierz datę"}
        </span>
        <Calendar
          className={`h-4 w-4 shrink-0 transition-colors ${
            open ? "text-[#1b3b36]" : "text-[#78716c]"
          }`}
          strokeWidth={1.5}
        />
      </button>

      {open && (
        <>
          {/* Mobile centered overlay rendered via portal to avoid backdrop-blur/transform containing blocks */}
          {mounted &&
            createPortal(
              <div
                className="sm:hidden fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 animate-backdrop-in"
                onClick={() => setOpen(false)}
              >
                <div
                  ref={mobileDialogRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label={ariaLabel}
                  className="animate-modal-in w-full max-w-[332px] rounded-[12px] border border-black/[0.08] bg-white p-4 shadow-[0_24px_60px_-16px_rgba(28,25,23,0.35)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {calendarBody}
                </div>
              </div>,
              document.body
            )}

          {/* Desktop anchored popover */}
          <div
            role="dialog"
            aria-label={ariaLabel}
            className={`hidden sm:block animate-popover-in absolute z-50 w-[296px] rounded-[10px] border border-black/[0.08] bg-white p-4 shadow-[0_18px_44px_-12px_rgba(28,25,23,0.22),0_0_0_1px_rgba(28,25,23,0.04)] ${
              align === "right" ? "right-0" : "left-0"
            } ${
              direction === "up"
                ? "bottom-[calc(100%+8px)] origin-bottom"
                : "top-[calc(100%+6px)] origin-top"
            }`}
          >
            {calendarBody}
          </div>
        </>
      )}
    </div>
  );
}
