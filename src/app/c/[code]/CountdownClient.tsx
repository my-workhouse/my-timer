"use client";

import { useState, useEffect } from "react";
import { Copy, Check, Code } from "lucide-react";
import CountdownDisplay from "@/components/CountdownDisplay";
import type { CountdownData } from "@/lib/kv";

export default function CountdownClient({
  code,
  data,
}: {
  code: string;
  data: CountdownData;
}) {
  const [copied, setCopied] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigin(window.location.origin);
  }, []);

  const shareUrl = `${origin}/c/${code}`;
  const embedCode = `<iframe src="${shareUrl}/embed" style="width:100%;max-width:600px;height:200px;border:none;" allow="autoplay"></iframe>`;

  async function copyToClipboard(text: string, setState: (v: boolean) => void) {
    try {
      await navigator.clipboard.writeText(text);
      setState(true);
      setTimeout(() => setState(false), 2000);
    } catch {
      // Fallback for older browsers
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setState(true);
      setTimeout(() => setState(false), 2000);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <CountdownDisplay
        targetDate={data.targetDate}
        timezone={data.timezone}
        title={data.title}
        template={data.template}
      />

      {/* Share & Embed */}
      <div className="mt-12 space-y-4 border-t border-zinc-200 dark:border-zinc-700 pt-8">
        {/* Share link */}
        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1.5">
            Share this countdown
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-xs font-mono focus:outline-none"
            />
            <button
              onClick={() => copyToClipboard(shareUrl, setCopied)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-green-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        {/* Embed code */}
        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1.5">
            <Code className="inline h-3 w-3 mr-1" />
            Embed on your website
          </label>
          <div className="flex gap-2">
            <textarea
              readOnly
              value={embedCode}
              rows={3}
              className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-xs font-mono focus:outline-none resize-none"
            />
            <button
              onClick={() => copyToClipboard(embedCode, setEmbedCopied)}
              className="inline-flex items-center gap-1 self-start rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {embedCopied ? (
                <Check className="h-3.5 w-3.5 text-green-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {embedCopied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>
      </div>

      {/* Create another */}
      <div className="mt-6 text-center">
        <a
          href="/countdown"
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 underline underline-offset-2"
        >
          Create another countdown
        </a>
      </div>
    </div>
  );
}
