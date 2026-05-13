"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";

const PRESETS = [
  { label: "1 min", seconds: 60 },
  { label: "5 min", seconds: 300 },
  { label: "10 min", seconds: 600 },
  { label: "30 min", seconds: 1800 },
];

export default function TimerPage() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(300);
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<"countdown" | "countup">("countdown");
  const [expired, setExpired] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Ensure audio is created client-side only
  useEffect(() => {
    audioRef.current = new Audio(
      "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACAf39/f4B/f3+AgH9/f3+AgH9/f4CAf39/gIB/f3+AgH9/f4CAf39/gIB/f3+AgH9/f4CAf39/gIB/f3+AgH9/f4B/f3+AgH9/f3+AgH9/f4CAf39/gH9/f4CAf39/gH9/f4CAf39/gH9/f4B/f3+AgH9/f4B/f3+AgH9/f4B/f3+AgH9/f4B/f3+AgH9/f4B/f3+AgH9/f3+AgH9/f3+AgH9/f4B/f3+AgH9/f3+AgH9/f4B/f3+AgH9/f4B/f3+AgH9/f4B/f3+AgH9/f4B/f3+AgH9/f4B/f3+AgH9/f3+AgH9/f3+AgH9/f4B/f3+AgH9/f3+AgH9/f4B/f3+AgH9/f4CA"
    );
  }, []);

  const applyTotal = useCallback((total: number) => {
    setTotalSeconds(total);
    setRemaining(total);
    setExpired(false);
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const startTimer = useCallback(() => {
    if (running) return;
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (mode === "countdown") {
          if (prev <= 1) {
            // Timer expired
            if (intervalRef.current) clearInterval(intervalRef.current);
            setRunning(false);
            setExpired(true);
            audioRef.current?.play().catch(() => {});
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);
  }, [running, mode]);

  const pauseTimer = useCallback(() => {
    if (!running) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
  }, [running]);

  const resetTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
    setRemaining(totalSeconds);
    setExpired(false);
  }, [totalSeconds]);

  const applyPreset = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    setHours(h);
    setMinutes(m);
    setSeconds(s);
    applyTotal(secs);
  };

  const handleCustomSet = () => {
    const total = hours * 3600 + minutes * 60 + seconds;
    if (total > 0) {
      applyTotal(total);
    }
  };

  const formatDisplay = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-xl font-bold mb-8 text-center">Timer</h1>

      {/* Mode toggle */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex rounded-lg border border-zinc-300 dark:border-zinc-700 overflow-hidden">
          <button
            onClick={() => { setMode("countdown"); resetTimer(); }}
            className={`px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === "countdown"
                ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            Countdown
          </button>
          <button
            onClick={() => { setMode("countup"); resetTimer(); }}
            className={`px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === "countup"
                ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            Count Up
          </button>
        </div>
      </div>

      {/* Display */}
      <div className="text-center mb-8">
        <div
          className={`text-6xl sm:text-7xl font-mono font-bold tabular-nums tracking-tight transition-colors ${
            expired ? "text-red-500 animate-pulse" : ""
          }`}
        >
          {formatDisplay(remaining)}
        </div>
        {expired && <p className="text-red-500 text-sm mt-2 font-medium">Time&apos;s up!</p>}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 mb-8">
        {!running ? (
          <button
            onClick={startTimer}
            className="inline-flex items-center gap-2 rounded-full bg-green-600 text-white px-6 py-3 font-medium hover:bg-green-700 transition-colors"
          >
            <Play className="h-4 w-4" fill="currentColor" />
            {remaining !== totalSeconds ? "Resume" : "Start"}
          </button>
        ) : (
          <button
            onClick={pauseTimer}
            className="inline-flex items-center gap-2 rounded-full bg-amber-500 text-white px-6 py-3 font-medium hover:bg-amber-600 transition-colors"
          >
            <Pause className="h-4 w-4" fill="currentColor" />
            Pause
          </button>
        )}
        <button
          onClick={resetTimer}
          className="inline-flex items-center gap-2 rounded-full border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>

      {/* Set time (countdown mode) */}
      {mode === "countdown" && (
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-6 space-y-4">
          <div className="flex items-center justify-center gap-2">
            <input
              type="number"
              min={0}
              max={99}
              value={hours}
              onChange={(e) => setHours(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-16 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400"
              placeholder="hr"
            />
            <span className="text-zinc-400 text-sm">h</span>
            <input
              type="number"
              min={0}
              max={59}
              value={minutes}
              onChange={(e) => setMinutes(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
              className="w-16 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400"
              placeholder="min"
            />
            <span className="text-zinc-400 text-sm">m</span>
            <input
              type="number"
              min={0}
              max={59}
              value={seconds}
              onChange={(e) => setSeconds(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
              className="w-16 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400"
              placeholder="sec"
            />
            <span className="text-zinc-400 text-sm">s</span>
            <button
              onClick={handleCustomSet}
              className="ml-2 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Set
            </button>
          </div>

          {/* Presets */}
          <div className="flex justify-center gap-2 flex-wrap">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPreset(p.seconds)}
                className="rounded-full border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
