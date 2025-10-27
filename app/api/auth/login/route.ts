import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    // Verifica la password
    const correctPassword = process.env.PORTAL_PASSWORD;
    if (!correctPassword) {
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    if (password !== correctPassword) {
      return NextResponse.json(
        { error: "Incorrect password" },
        { status: 401 }
      );
    }

    // Imposta cookie di autenticazione (valido per 30 giorni)
    const cookieStore = await cookies();
    cookieStore.set("hades_auth", "authenticated", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 giorni
      path: "/",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Auth] Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
