import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const key = process.env.GEMINI_API_KEY?.trim();
  const aiConfigured = Boolean(key && key !== "your_key_here");
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  return NextResponse.json(
    {
      ok: true,
      aiConfigured,
      model,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
