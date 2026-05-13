import { Metadata } from "next";
import { getCountdown } from "@/lib/kv";
import CountdownClient from "./CountdownClient";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ code: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const data = await getCountdown(code);

  if (!data) {
    return { title: "Countdown Not Found" };
  }

  const targetDate = new Date(data.targetDate);
  const formatted = targetDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return {
    title: `${data.title} — Countdown to ${formatted}`,
    description: `Countdown to ${data.title}. Target: ${formatted} (${data.timezone}).`,
    openGraph: {
      title: `${data.title} — Countdown`,
      description: `Live countdown to ${formatted}`,
    },
  };
}

export default async function CountdownPage({ params }: Props) {
  const { code } = await params;
  const data = await getCountdown(code);

  if (!data) {
    notFound();
  }

  return <CountdownClient code={code} data={data} />;
}
