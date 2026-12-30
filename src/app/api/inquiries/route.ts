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

const inquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(180),
  sender_type: z
    .enum(["brand-client", "hiring-manager", "agency"])
    .default("brand-client"),
  project_type: z.string().trim().min(2).max(120),
  budget_range: z.string().trim().max(80).optional().nullable(),
  message: z
    .string()
    .trim()
    .min(10, "Please share a short brief (at least 10 characters)")
    .max(4000),
  website: z.string().max(200).optional(),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = inquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check the required fields.",
        },
        { status: 400 }
      );
    }

    // Silent bot honeypot check
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json(
        {
          ok: true,
          message: "Brief received. Expect a reply within 24 hours.",
        },
        { status: 201 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          error:
            "Direct brief inbox is temporarily offline. Please email nasrin.akther.2426@gmail.com or book a 15-min call on Calendly.",
        },
        { status: 503 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const { error } = await supabase.from("inquiries").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      sender_type: parsed.data.sender_type,
      project_type: parsed.data.project_type,
      budget_range: parsed.data.budget_range || null,
      message: parsed.data.message,
      status: "new",
    });

    if (error) {
      return NextResponse.json(
        { error: "Could not save your inquiry. Please email directly." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        mode: "live",
        message: "Brief received. Expect a reply within 24 hours.",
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
