import { notFound } from "next/navigation";
import { getCountdown } from "@/lib/kv";
import EmbedClient from "./EmbedClient";

interface Props {
  params: Promise<{ code: string }>;
}

export default async function EmbedPage({ params }: Props) {
  const { code } = await params;
  const data = await getCountdown(code);

  if (!data) {
    notFound();
  }

  return <EmbedClient data={data} />;
}
