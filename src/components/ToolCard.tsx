import Link from "next/link";
import { type LucideIcon } from "lucide-react";

interface ToolCardProps {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

export default function ToolCard({ href, icon: Icon, title, description }: ToolCardProps) {
  return (
    <Link
      href={href}
      className="group block rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 transition-all hover:border-zinc-400 dark:hover:border-zinc-600 hover:shadow-md"
    >
      <Icon className="mb-3 h-8 w-8 text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" />
      <h2 className="font-semibold text-lg mb-1">{title}</h2>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{description}</p>
    </Link>
  );
}
