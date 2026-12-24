"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Minus, Plus } from "lucide-react";

export interface CustomSelectOption {
  value: string;
  label: string;
  meta?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Wybierz...",
  ariaLabel,
  className = "",
  direction = "down",
}: {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  direction?: "down" | "up";
}) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const idx = options.findIndex((o) => o.value === value);
    setHighlighted(idx >= 0 ? idx : 0);

    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlighted((i) => (i + 1) % options.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlighted((i) => (i - 1 + options.length) % options.length);
      } else if (e.key === "Home") {
        e.preventDefault();
        setHighlighted(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setHighlighted(Math.max(0, options.length - 1));
      } else if (e.key === "Enter" || e.key === " ") {
        const target = e.target as HTMLElement;
        if (rootRef.current && rootRef.current.contains(target)) {
          e.preventDefault();
          const opt = options[highlighted];
          if (opt) {
            onChange(opt.value);
            setOpen(false);
          }
        }
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, options.length, highlighted]);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-[6px] border bg-white px-3.5 text-left text-[14px] text-[#1c1917] transition-[border-color,box-shadow] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3b36]/25 ${
          open ? "border-[#1b3b36]" : "border-black/[0.14] hover:border-black/[0.28]"
        }`}
      >
        <span className="truncate font-normal">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#78716c] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "rotate-180 text-[#1b3b36]" : ""
          }`}
          strokeWidth={1.5}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`animate-popover-in absolute left-0 right-0 z-50 overflow-hidden rounded-[8px] border border-black/[0.08] bg-white p-1 shadow-[0_14px_34px_-10px_rgba(28,25,23,0.18),0_0_0_1px_rgba(28,25,23,0.04)] ${
            direction === "up"
              ? "bottom-[calc(100%+6px)] origin-bottom"
              : "top-[calc(100%+6px)] origin-top"
          }`}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlighted;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlighted(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-[6px] px-3 py-2.5 text-left text-[14px] transition-colors duration-100 cursor-pointer ${
                  isSelected
                    ? "bg-[#eef3f1] text-[#1b3b36] font-medium"
                    : isHighlighted
                    ? "bg-[#f7f5f0] text-[#1c1917]"
                    : "text-[#1c1917] hover:bg-[#f7f5f0]"
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate">{opt.label}</div>
                  {opt.meta && (
                    <div className="truncate text-[12px] font-normal text-[#78716c] tabular-nums">
                      {opt.meta}
                    </div>
                  )}
                </div>
                {isSelected && (
                  <Check className="h-4 w-4 shrink-0 text-[#1b3b36]" strokeWidth={1.75} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function GuestStepper({
  value,
  onChange,
  min = 1,
  max = 6,
  ariaLabel = "Liczba gości",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  ariaLabel?: string;
}) {
  const formatLabel = (n: number) => {
    if (n === 1) return "1 os.";
    return `${n} os.`;
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex h-11 w-full items-center justify-between rounded-[6px] border border-black/[0.14] bg-white px-1.5 transition-colors hover:border-black/[0.28]"
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Zmniejsz liczbę gości"
        className="flex h-8 w-8 items-center justify-center rounded-[5px] text-[#1c1917] transition-[background-color,transform] duration-150 hover:bg-[#f7f5f0] active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-not-allowed"
      >
        <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
      </button>
      <span className="text-[14px] font-medium text-[#1c1917] tabular-nums select-none">
        {formatLabel(value)}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Zwiększ liczbę gości"
        className="flex h-8 w-8 items-center justify-center rounded-[5px] text-[#1c1917] transition-[background-color,transform] duration-150 hover:bg-[#f7f5f0] active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-not-allowed"
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
      </button>
    </div>
  );
}

export function CustomCheckbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-[13px] text-[#57534e] hover:text-[#1c1917] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3b36]/25 rounded-[4px]"
    >
      <span
        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[4px] border transition-[background-color,border-color,transform] duration-150 ${
          checked
            ? "border-[#1b3b36] bg-[#1b3b36] text-white"
            : "border-black/[0.22] bg-white"
        }`}
      >
        <Check
          className={`h-3 w-3 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            checked ? "scale-100 opacity-100" : "scale-50 opacity-0"
          }`}
          strokeWidth={2.5}
        />
      </span>
      <span>{label}</span>
    </button>
  );
}
