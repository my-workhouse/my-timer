import { Clock, TimerIcon, StopCircle, CalendarDays } from "lucide-react";
import ToolCard from "@/components/ToolCard";

const tools = [
  {
    href: "/countdown",
    icon: Clock,
    title: "Countdown",
    description:
      "Create beautiful countdowns with shareable links and embed codes. Automatic timezone detection.",
  },
  {
    href: "/stopwatch",
    icon: StopCircle,
    title: "Stopwatch",
    description:
      "Precision online stopwatch with lap recording. Start, stop, and reset instantly.",
  },
  {
    href: "/timer",
    icon: TimerIcon,
    title: "Timer",
    description:
      "Set a countdown timer with presets or custom duration. Alert when time's up.",
  },
  {
    href: "/date-calc",
    icon: CalendarDays,
    title: "Date Calculator",
    description:
      "Calculate days between dates or add/subtract days from any date.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-3">
          Free Online Time Tools
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-lg max-w-xl mx-auto">
          Countdowns, stopwatch, timer, and date calculator. No sign-up, no ads, just tools that work.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tools.map((tool) => (
          <ToolCard key={tool.href} {...tool} />
        ))}
      </div>
    </div>
  );
}
