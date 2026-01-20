import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

type StoragePayload = {
  sessions: Array<{
    id: string;
    title: string;
    messages: Array<{ role: "user" | "assistant"; content: string }>;
    createdAt: string;
    updatedAt: string;
  }>;
  activeSessionId: string | null;
  completedLessons: Record<string, boolean>;
};

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "ghostwire.json");

const emptyPayload: StoragePayload = {
  sessions: [],
  activeSessionId: null,
  completedLessons: {},
};

const readStorage = async (): Promise<StoragePayload> => {
  try {
    const raw = await fs.readFile(dataFile, "utf-8");
    const parsed = JSON.parse(raw) as StoragePayload;
    return {
      ...emptyPayload,
      ...parsed,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      completedLessons: parsed.completedLessons ?? {},
    };
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return emptyPayload;
    }
    return emptyPayload;
  }
};

const writeStorage = async (payload: StoragePayload) => {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(payload, null, 2), "utf-8");
};

export async function GET() {
  const data = await readStorage();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<StoragePayload>;
    const sessions = Array.isArray(body.sessions) ? body.sessions : [];
    const completedLessons = body.completedLessons ?? {};
    const activeSessionId =
      typeof body.activeSessionId === "string" || body.activeSessionId === null
        ? body.activeSessionId
        : null;

    const payload: StoragePayload = {
      sessions,
      completedLessons,
      activeSessionId,
    };

    await writeStorage(payload);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save storage";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
