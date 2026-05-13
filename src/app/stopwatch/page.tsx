"use client";

import { useState, useRef, useCallback } from "react";
import { Play, Pause, RotateCcw, Flag } from "lucide-react";

interface Lap {
  id: number;
  split: number; // milliseconds
}

export default function StopwatchPage() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  const startRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pauseAccumRef = useRef<number>(0);

  const startTimer = useCallback(() => {
    if (running) return;
    startRef.current = Date.now();
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setElapsed(pauseAccumRef.current + (Date.now() - startRef.current));
    }, 10);
  }, [running]);

  const stopTimer = useCallback(() => {
    if (!running) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    pauseAccumRef.current = elapsed;
    setRunning(false);
  }, [running, elapsed]);

  const resetTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setElapsed(0);
    pauseAccumRef.current = 0;
    setRunning(false);
    setLaps([]);
  }, []);

  const recordLap = useCallback(() => {
    if (!running) return;
    setLaps((prev) => [{ id: prev.length + 1, split: elapsed }, ...prev]);
  }, [running, elapsed]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
    }
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-xl font-bold mb-8 text-center">Stopwatch</h1>

      {/* Display */}
      <div className="text-center mb-8">
        <div className="text-6xl sm:text-7xl font-mono font-bold tabular-nums tracking-tight">
          {formatTime(elapsed)}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 mb-8">
        {!running ? (
          <button
            onClick={startTimer}
            className="inline-flex items-center gap-2 rounded-full bg-green-600 text-white px-6 py-3 font-medium hover:bg-green-700 transition-colors"
          >
            <Play className="h-4 w-4" fill="currentColor" />
            {elapsed > 0 ? "Resume" : "Start"}
          </button>
        ) : (
          <button
            onClick={stopTimer}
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
        {running && (
          <button
            onClick={recordLap}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 dark:border-zinc-700 px-4 py-3 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <Flag className="h-4 w-4" />
            Lap
          </button>
        )}
      </div>

      {/* Lap list */}
      {laps.length > 0 && (
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <h2 className="text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">
            Laps
          </h2>
          <div className="space-y-1 max-h-60 overflow-y-auto">
            {laps.map((lap) => (
              <div
                key={lap.id}
                className="flex justify-between text-sm py-1 px-2 rounded hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <span className="text-zinc-400">Lap {lap.id}</span>
                <span className="font-mono tabular-nums">{formatTime(lap.split)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
