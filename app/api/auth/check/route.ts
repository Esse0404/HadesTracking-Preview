import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const authCookie = cookieStore.get("hades_auth");

    return NextResponse.json({
      authenticated: authCookie?.value === "authenticated",
    });
  } catch (error) {
    return NextResponse.json({ authenticated: false });
  }
}
