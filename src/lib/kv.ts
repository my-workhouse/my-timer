import { kv } from "@vercel/kv";

export interface CountdownData {
  targetDate: string;
  timezone: string;
  title: string;
  template: "minimal" | "digital" | "flip-card";
  createdAt: number;
}

// Use globalThis so data survives Turbopack HMR in dev mode
const globalStore = globalThis as typeof globalThis & {
  __countdownStore?: Map<string, string>;
};

function getMemoryStore(): Map<string, string> {
  if (!globalStore.__countdownStore) {
    globalStore.__countdownStore = new Map<string, string>();
    console.log("Created in-memory countdown store");
  }
  return globalStore.__countdownStore;
}

let kvAvailable: boolean | null = null;

async function isKvAvailable(): Promise<boolean> {
  if (kvAvailable !== null) return kvAvailable;
  try {
    await kv.ping();
    kvAvailable = true;
  } catch {
    kvAvailable = false;
    console.warn("Vercel KV not configured, using in-memory storage (data lost on restart)");
  }
  return kvAvailable;
}

export async function saveCountdown(
  code: string,
  data: CountdownData
): Promise<void> {
  if (await isKvAvailable()) {
    await kv.set(`countdown:${code}`, JSON.stringify(data), { ex: 31536000 });
  } else {
    getMemoryStore().set(`countdown:${code}`, JSON.stringify(data));
  }
}

export async function getCountdown(code: string): Promise<CountdownData | null> {
  if (await isKvAvailable()) {
    const raw = await kv.get<string>(`countdown:${code}`);
    if (!raw) return null;
    return JSON.parse(raw) as CountdownData;
  }
  const raw = getMemoryStore().get(`countdown:${code}`);
  if (!raw) return null;
  return JSON.parse(raw) as CountdownData;
}
