"use client";

import { useState, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const COMMON_TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Moscow",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Australia/Sydney",
  "Pacific/Auckland",
];

const TEMPLATES = [
  { value: "minimal", label: "Minimal", desc: "Clean text display" },
  { value: "digital", label: "Digital", desc: "LED-style numbers" },
  { value: "flip-card", label: "Flip Card", desc: "Animated flip cards" },
];

/** Shared input styling for segmented fields */
const segInputClass =
  "w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-2 text-center text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-zinc-400";

function buildDateISO(year: string, month: string, day: string, hour: string, minute: string, second: string) {
  if (!year || !month || !day) return "";
  const y = year.padStart(4, "0");
  const mo = month.padStart(2, "0");
  const d = day.padStart(2, "0");
  const h = (hour || "00").padStart(2, "0");
  const mi = (minute || "00").padStart(2, "0");
  const s = (second || "00").padStart(2, "0");
  return `${y}-${mo}-${d}T${h}:${mi}:${s}`;
}

export default function CountdownCreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [second, setSecond] = useState("");
  const [timezone, setTimezone] = useState(() => {
    if (typeof Intl !== "undefined") {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    }
    return "";
  });
  const [template, setTemplate] = useState("minimal");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const dateWarning = useMemo(() => {
    const iso = buildDateISO(year, month, day, hour, minute, second);
    if (iso) {
      const target = new Date(iso);
      if (target < new Date()) {
        return "This date is in the past. Countdown will show as ended.";
      }
    }
    return "";
  }, [year, month, day, hour, minute, second]);

  const yearRef = useRef<HTMLInputElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const dayRef = useRef<HTMLInputElement>(null);
  const hourRef = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);
  const secondRef = useRef<HTMLInputElement>(null);

  // ---- helpers for auto-advance & digit-only input ----

  function handleSegChange(
    value: string,
    maxLen: number,
    nextRef: React.RefObject<HTMLInputElement | null>,
    setter: (v: string) => void,
  ) {
    // strip non-digits
    const digits = value.replace(/\D/g, "").slice(0, maxLen);
    setter(digits);
    if (digits.length >= maxLen) {
      nextRef.current?.focus();
      nextRef.current?.select();
    }
  }

  function handleYearChange(e: React.ChangeEvent<HTMLInputElement>) {
    handleSegChange(e.target.value, 4, monthRef, setYear);
  }

  function handleMonthChange(e: React.ChangeEvent<HTMLInputElement>) {
    handleSegChange(e.target.value, 2, dayRef, setMonth);
  }

  function handleDayChange(e: React.ChangeEvent<HTMLInputElement>) {
    handleSegChange(e.target.value, 2, hourRef, setDay);
  }

  function handleHourChange(e: React.ChangeEvent<HTMLInputElement>) {
    handleSegChange(e.target.value, 2, minuteRef, setHour);
  }

  function handleMinuteChange(e: React.ChangeEvent<HTMLInputElement>) {
    handleSegChange(e.target.value, 2, secondRef, setMinute);
  }

  function handleSecondChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
    setSecond(digits);
  }

  function handleSegKeyDown(
    e: React.KeyboardEvent<HTMLInputElement>,
    prevRef: React.RefObject<HTMLInputElement | null>,
    currentValue: string,
  ) {
    if (e.key === "Backspace" && currentValue === "" && prevRef.current) {
      prevRef.current.focus();
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!year || !month || !day) {
      setError("Please enter a valid date (yyyy/MM/dd).");
      return;
    }

    setLoading(true);
    try {
      const iso = buildDateISO(year, month, day, hour, minute, second);
      const targetDate = new Date(iso);

      const res = await fetch("/api/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetDate: targetDate.toISOString(),
          timezone,
          title: title.trim() || "Countdown",
          template,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to create countdown.");
        setLoading(false);
        return;
      }

      const { code } = await res.json();
      router.push(`/c/${code}`);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">Create a Countdown</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium mb-1">Title (optional)</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., New Year 2027"
            maxLength={100}
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400"
          />
        </div>

        {/* Date: yyyy / MM / dd */}
        <div>
          <label className="block text-sm font-medium mb-1">Date *</label>
          <div className="flex items-center gap-1">
            <input
              ref={yearRef}
              type="text"
              inputMode="numeric"
              value={year}
              onChange={handleYearChange}
              onKeyDown={(e) => handleSegKeyDown(e, yearRef, year)}
              placeholder="yyyy"
              maxLength={4}
              className={segInputClass}
              style={{ width: "5ch" }}
            />
            <span className="text-zinc-400 font-mono text-sm">/</span>
            <input
              ref={monthRef}
              type="text"
              inputMode="numeric"
              value={month}
              onChange={handleMonthChange}
              onKeyDown={(e) => handleSegKeyDown(e, yearRef, month)}
              placeholder="MM"
              maxLength={2}
              className={segInputClass}
              style={{ width: "3.5ch" }}
            />
            <span className="text-zinc-400 font-mono text-sm">/</span>
            <input
              ref={dayRef}
              type="text"
              inputMode="numeric"
              value={day}
              onChange={handleDayChange}
              onKeyDown={(e) => handleSegKeyDown(e, monthRef, day)}
              placeholder="DD"
              maxLength={2}
              className={segInputClass}
              style={{ width: "3.5ch" }}
            />
          </div>
        </div>

        {/* Time: HH : mm : ss */}
        <div>
          <label className="block text-sm font-medium mb-1">Time</label>
          <div className="flex items-center gap-1">
            <input
              ref={hourRef}
              type="text"
              inputMode="numeric"
              value={hour}
              onChange={handleHourChange}
              onKeyDown={(e) => handleSegKeyDown(e, dayRef, hour)}
              placeholder="HH"
              maxLength={2}
              className={segInputClass}
              style={{ width: "3.5ch" }}
            />
            <span className="text-zinc-400 font-mono text-sm">:</span>
            <input
              ref={minuteRef}
              type="text"
              inputMode="numeric"
              value={minute}
              onChange={handleMinuteChange}
              onKeyDown={(e) => handleSegKeyDown(e, hourRef, minute)}
              placeholder="MM"
              maxLength={2}
              className={segInputClass}
              style={{ width: "3.5ch" }}
            />
            <span className="text-zinc-400 font-mono text-sm">:</span>
            <input
              ref={secondRef}
              type="text"
              inputMode="numeric"
              value={second}
              onChange={handleSecondChange}
              onKeyDown={(e) => handleSegKeyDown(e, minuteRef, second)}
              placeholder="SS"
              maxLength={2}
              className={segInputClass}
              style={{ width: "3.5ch" }}
            />
          </div>
        </div>

        {dateWarning && (
          <p className="text-amber-600 dark:text-amber-400 text-xs">{dateWarning}</p>
        )}

        {/* Timezone */}
        <div>
          <label className="block text-sm font-medium mb-1">Target Timezone</label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400"
          >
            {COMMON_TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz.replace("_", " ")}
              </option>
            ))}
          </select>
          <p className="text-xs text-zinc-400 mt-1">
            The target time in this timezone. Viewers see correct remaining time regardless of their location.
          </p>
        </div>

        {/* Template */}
        <div>
          <label className="block text-sm font-medium mb-2">Display Style</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTemplate(t.value)}
                className={`rounded-lg border px-3 py-2 text-xs text-center transition-all ${
                  template === t.value
                    ? "border-zinc-900 dark:border-zinc-100 bg-zinc-100 dark:bg-zinc-800 font-medium"
                    : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-400"
                }`}
              >
                <div className="font-medium">{t.label}</div>
                <div className="text-zinc-400 mt-0.5">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium py-2.5 text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Creating..." : "Create Countdown"}
        </button>
      </form>
    </div>
  );
}
