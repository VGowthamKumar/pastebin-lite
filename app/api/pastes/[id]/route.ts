export const runtime = "nodejs";

import { NextResponse } from "next/server";
import redis from "../../../../lib/redis";

type Paste = {
  content: string;
  created_at: number;
  ttl_seconds: number | null;
  max_views: number | null;
  views: number;
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  console.log("FETCHING PASTE WITH KEY:", `paste:${id}`);

  const raw = await redis.get(`paste:${id}`);

  if (!raw) {
    return NextResponse.json(
      { error: "Paste not found" },
      { status: 404 }
    );
  }

  const paste: Paste = JSON.parse(raw as string);
  const now = Date.now();

  // TTL check
  if (
    paste.ttl_seconds !== null &&
    now > paste.created_at + paste.ttl_seconds * 1000
  ) {
    return NextResponse.json(
      { error: "Paste expired" },
      { status: 404 }
    );
  }

  // View limit check
  if (
    paste.max_views !== null &&
    paste.views >= paste.max_views
  ) {
    return NextResponse.json(
      { error: "View limit exceeded" },
      { status: 404 }
    );
  }

  // Increment views
  paste.views += 1;
  await redis.set(`paste:${id}`, JSON.stringify(paste));

  const remaining_views =
    paste.max_views === null
      ? null
      : paste.max_views - paste.views;

  const expires_at =
    paste.ttl_seconds === null
      ? null
      : new Date(
          paste.created_at + paste.ttl_seconds * 1000
        ).toISOString();

  return NextResponse.json({
    content: paste.content,
    remaining_views,
    expires_at,
  });
}
