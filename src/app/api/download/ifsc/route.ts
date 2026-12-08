import { NextRequest, NextResponse } from "next/server";

// The CSV is pre-generated at build time into public/downloads/ by
// scripts/generate-downloads.mjs (see the "prebuild" npm script), so runtime
// requests never have to parse the ~59 MB bank_branches.json.
const STATIC_CSV = "/downloads/multisheets-all-india-bank-ifsc.csv";

export async function GET(req: NextRequest) {
  // Build the absolute Location from the public host headers — req.url points
  // at the internal bind address (e.g. 0.0.0.0:3000) behind Hostinger's proxy.
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") ?? "https";
  const base = host ? `${proto}://${host}` : req.nextUrl.origin;
  return NextResponse.redirect(new URL(STATIC_CSV, base), 308);
}
