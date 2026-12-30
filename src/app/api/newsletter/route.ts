import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_IP = 6;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_IP) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(180),
  source: z.string().trim().max(60).optional().default("portfolio-footer"),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email address." },
        { status: 400 }
      );
    }

    const normalizedEmail = parsed.data.email.toLowerCase();

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          ok: true,
          message: "Subscribed. Thank you for joining.",
        },
        { status: 201 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const { error } = await supabase.from("newsletter_subscribers").insert({
      email: normalizedEmail,
      source: parsed.data.source,
    });

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { ok: true, message: "You are already on the list." },
          { status: 200 }
        );
      }
      return NextResponse.json(
        { error: "Could not complete signup right now." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        mode: "live",
        message: "Subscribed. Expect occasional notes on new commercial releases.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
