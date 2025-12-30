export const runtime = "nodejs";

import { NextResponse } from "next/server";
import crypto from "crypto";
import redis from "../../../lib/redis";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { content, ttl_seconds, max_views } = body;

    if (typeof content !== "string" || content.trim() === "") {
      return NextResponse.json(
        { error: "content must be a non-empty string" },
        { status: 400 }
      );
    }

    if (
      ttl_seconds !== undefined &&
      (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)
    ) {
      return NextResponse.json(
        { error: "ttl_seconds must be an integer >= 1" },
        { status: 400 }
      );
    }

    if (
      max_views !== undefined &&
      (!Number.isInteger(max_views) || max_views < 1)
    ) {
      return NextResponse.json(
        { error: "max_views must be an integer >= 1" },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();

    const paste = {
      content,
      created_at: Date.now(),
      ttl_seconds: ttl_seconds ?? null,
      max_views: max_views ?? null,
      views: 0,
    };

    await redis.set(`paste:${id}`, JSON.stringify(paste));

    return NextResponse.json({
      id,
      url: `http://localhost:3000/p/${id}`,
    });
  } catch (err) {
    console.error("🔥 POST /api/pastes CRASH:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
