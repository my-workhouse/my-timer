"use client";

import { useEffect, useState } from "react";

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

export function useCountdown(targetUTC: string): TimeRemaining {
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    calcRemaining(targetUTC)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(calcRemaining(targetUTC));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetUTC]);

  return remaining;
}

function calcRemaining(targetUTC: string): TimeRemaining {
  const target = new Date(targetUTC).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

interface CountdownDisplayProps {
  targetDate: string;
  timezone: string;
  title: string;
  template: "minimal" | "digital" | "flip-card";
}

export default function CountdownDisplay({
  targetDate,
  timezone,
  title,
  template,
}: CountdownDisplayProps) {
  const remaining = useCountdown(targetDate);

  const targetDateObj = new Date(targetDate);
  const targetInTz = targetDateObj.toLocaleString("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const viewerLocal = targetDateObj.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const pad = (n: number) => String(n).padStart(2, "0");

  if (remaining.expired) {
    return (
      <div className="text-center py-8">
        <h2 className="text-lg font-semibold text-zinc-500 mb-2">Countdown Ended</h2>
        <p className="text-sm text-zinc-400">{title}</p>
        <p className="text-xs text-zinc-400 mt-1">{targetInTz}</p>
      </div>
    );
  }

  // Template renderers
  if (template === "digital") {
    return (
      <div className="text-center">
        <h2 className="text-sm font-medium text-zinc-500 mb-6">{title}</h2>
        {/* Mobile: 2x2 grid without separators */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:hidden">
          <DigitalUnit value={remaining.days} label="Days" />
          <DigitalUnit value={remaining.hours} label="Hours" />
          <DigitalUnit value={remaining.minutes} label="Min" />
          <DigitalUnit value={remaining.seconds} label="Sec" />
        </div>
        {/* Desktop: flex row with separators */}
        <div className="hidden sm:flex items-center justify-center gap-3 sm:gap-5">
          <DigitalUnit value={remaining.days} label="Days" />
          <span className="text-3xl sm:text-5xl font-light text-zinc-400">:</span>
          <DigitalUnit value={remaining.hours} label="Hours" />
          <span className="text-3xl sm:text-5xl font-light text-zinc-400">:</span>
          <DigitalUnit value={remaining.minutes} label="Min" />
          <span className="text-3xl sm:text-5xl font-light text-zinc-400">:</span>
          <DigitalUnit value={remaining.seconds} label="Sec" />
        </div>
        <div className="mt-8 text-xs text-zinc-400 space-y-1">
          <p>Target: {targetInTz}</p>
          <p>Your local: {viewerLocal}</p>
        </div>
      </div>
    );
  }

  if (template === "flip-card") {
    return (
      <div className="text-center">
        <h2 className="text-sm font-medium text-zinc-500 mb-6">{title}</h2>
        {/* Mobile: 2x2 grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:hidden">
          <FlipUnit value={pad(remaining.days)} label="Days" />
          <FlipUnit value={pad(remaining.hours)} label="Hours" />
          <FlipUnit value={pad(remaining.minutes)} label="Min" />
          <FlipUnit value={pad(remaining.seconds)} label="Sec" />
        </div>
        {/* Desktop: flex row */}
        <div className="hidden sm:flex items-center justify-center gap-2 sm:gap-4">
          <FlipUnit value={pad(remaining.days)} label="Days" />
          <FlipUnit value={pad(remaining.hours)} label="Hours" />
          <FlipUnit value={pad(remaining.minutes)} label="Min" />
          <FlipUnit value={pad(remaining.seconds)} label="Sec" />
        </div>
        <div className="mt-8 text-xs text-zinc-400 space-y-1">
          <p>Target: {targetInTz}</p>
          <p>Your local: {viewerLocal}</p>
        </div>
      </div>
    );
  }

  // Default: minimal
  return (
    <div className="text-center">
      <h2 className="text-sm font-medium text-zinc-500 mb-6">{title}</h2>
      {/* Mobile: 2x2 grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:hidden">
        <MinimalUnit value={pad(remaining.days)} label="Days" />
        <MinimalUnit value={pad(remaining.hours)} label="Hours" />
        <MinimalUnit value={pad(remaining.minutes)} label="Min" />
        <MinimalUnit value={pad(remaining.seconds)} label="Sec" />
      </div>
      {/* Desktop: flex row */}
      <div className="hidden sm:flex items-center justify-center gap-4 sm:gap-8">
        <MinimalUnit value={pad(remaining.days)} label="Days" />
        <MinimalUnit value={pad(remaining.hours)} label="Hours" />
        <MinimalUnit value={pad(remaining.minutes)} label="Min" />
        <MinimalUnit value={pad(remaining.seconds)} label="Sec" />
      </div>
      <div className="mt-8 text-xs text-zinc-400 space-y-1">
        <p>Target: {targetInTz}</p>
        <p>Your local: {viewerLocal}</p>
      </div>
    </div>
  );
}

function MinimalUnit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-5xl sm:text-7xl font-bold tracking-tight tabular-nums">
        {value}
      </span>
      <span className="text-xs text-zinc-400 mt-1 uppercase tracking-wider">{label}</span>
    </div>
  );
}

function DigitalUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-4xl sm:text-6xl font-mono tabular-nums bg-zinc-100 dark:bg-zinc-800 rounded-lg px-3 py-1">
        {String(value).padStart(2, "0")}
      </span>
      <span className="text-xs text-zinc-400 mt-1 uppercase tracking-wider">{label}</span>
    </div>
  );
}

function FlipUnit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <div className="bg-zinc-900 dark:bg-zinc-800 text-white rounded-lg px-4 py-3 text-4xl sm:text-6xl font-bold tabular-nums shadow-lg">
          {value}
        </div>
      </div>
      <span className="text-xs text-zinc-400 mt-1 uppercase tracking-wider">{label}</span>
    </div>
  );
}
