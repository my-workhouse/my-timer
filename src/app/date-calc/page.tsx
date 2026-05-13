"use client";

import { useState } from "react";
import { ArrowRight, ArrowLeft, CalendarDays } from "lucide-react";

export default function DateCalcPage() {
  const [mode, setMode] = useState<"interval" | "addsub">("interval");

  // Interval mode
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [intervalResult, setIntervalResult] = useState<{
    days: number;
    weeks: number;
    remDays: number;
    months: number;
    remMonthsDays: number;
  } | null>(null);

  // Add/Sub mode
  const [baseDate, setBaseDate] = useState("");
  const [dayCount, setDayCount] = useState(30);
  const [operation, setOperation] = useState<"add" | "subtract">("add");
  const [addSubResult, setAddSubResult] = useState("");

  function calcInterval() {
    if (!startDate || !endDate) return;
    const start = new Date(startDate + "T00:00:00");
    const end = new Date(endDate + "T00:00:00");
    const diffMs = Math.abs(end.getTime() - start.getTime());
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(days / 7);
    const remDays = days % 7;

    // Approximate months calculation
    let months = 0;
    let temp = new Date(start < end ? start : end);
    const target = new Date(start < end ? end : start);
    while (
      new Date(temp.getFullYear(), temp.getMonth() + 1, temp.getDate()) <= target
    ) {
      temp = new Date(temp.getFullYear(), temp.getMonth() + 1, temp.getDate());
      months++;
    }
    const remMonthsDays = Math.floor(
      (target.getTime() - temp.getTime()) / (1000 * 60 * 60 * 24)
    );

    setIntervalResult({ days, weeks, remDays, months, remMonthsDays });
  }

  function calcAddSub() {
    if (!baseDate) return;
    const base = new Date(baseDate + "T00:00:00");
    const result = new Date(base);
    if (operation === "add") {
      result.setDate(result.getDate() + dayCount);
    } else {
      result.setDate(result.getDate() - dayCount);
    }
    setAddSubResult(
      result.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-xl font-bold mb-2 text-center">Date Calculator</h1>

      {/* Mode toggle */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex rounded-lg border border-zinc-300 dark:border-zinc-700 overflow-hidden">
          <button
            onClick={() => setMode("interval")}
            className={`px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === "interval"
                ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            Date Interval
          </button>
          <button
            onClick={() => setMode("addsub")}
            className={`px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === "addsub"
                ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            Add / Subtract
          </button>
        </div>
      </div>

      {mode === "interval" ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="block text-xs text-zinc-500 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400"
              />
            </div>
            <ArrowRight className="h-4 w-4 text-zinc-400 mt-5 shrink-0" />
            <div className="flex-1">
              <label className="block text-xs text-zinc-500 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400"
              />
            </div>
          </div>
          <button
            onClick={calcInterval}
            className="w-full rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium py-2.5 text-sm hover:opacity-90 transition-opacity"
          >
            Calculate Interval
          </button>

          {intervalResult && (
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 p-4 space-y-2">
              <ResultRow label="Total Days" value={intervalResult.days.toLocaleString()} />
              <ResultRow
                label="Weeks"
                value={`${intervalResult.weeks} weeks, ${intervalResult.remDays} days`}
              />
              <ResultRow
                label="Months"
                value={`${intervalResult.months} months, ${intervalResult.remMonthsDays} days`}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Base Date</label>
            <input
              type="date"
              value={baseDate}
              onChange={(e) => setBaseDate(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOperation("add")}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                operation === "add"
                  ? "border-green-500 bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300"
                  : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              <ArrowRight className="inline h-3 w-3 mr-1" />
              Add Days
            </button>
            <button
              onClick={() => setOperation("subtract")}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                operation === "subtract"
                  ? "border-red-500 bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300"
                  : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              <ArrowLeft className="inline h-3 w-3 mr-1" />
              Subtract Days
            </button>
          </div>

          <div>
            <label className="block text-xs text-zinc-500 mb-1">Number of Days</label>
            <input
              type="number"
              min={1}
              max={99999}
              value={dayCount}
              onChange={(e) => setDayCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400"
            />
          </div>

          <button
            onClick={calcAddSub}
            className="w-full rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium py-2.5 text-sm hover:opacity-90 transition-opacity"
          >
            Calculate Date
          </button>

          {addSubResult && (
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 p-4 text-center">
              <CalendarDays className="inline h-5 w-5 text-zinc-400 mb-2" />
              <p className="text-lg font-semibold">{addSubResult}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-1">
      <span className="text-sm text-zinc-500">{label}</span>
      <span className="text-sm font-medium font-mono">{value}</span>
    </div>
  );
}
