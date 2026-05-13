"use client";

import CountdownDisplay from "@/components/CountdownDisplay";
import type { CountdownData } from "@/lib/kv";

export default function EmbedClient({ data }: { data: CountdownData }) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-transparent p-4">
      <CountdownDisplay
        targetDate={data.targetDate}
        timezone={data.timezone}
        title={data.title}
        template={data.template}
      />
    </div>
  );
}
