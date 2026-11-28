import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { APP_VERSION } from "@/lib/version";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", database: "connected", version: APP_VERSION });
  } catch (e: unknown) {
    const detail = e instanceof Error ? JSON.stringify(e, Object.getOwnPropertyNames(e)) : String(e);
    console.error("資料庫連線失敗:", detail);
    return NextResponse.json({ status: "error", database: "disconnected", version: APP_VERSION, error: detail }, { status: 500 });
  }
}
