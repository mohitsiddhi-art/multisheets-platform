import { NextRequest, NextResponse } from "next/server";

// The CSV is pre-generated at build time into public/downloads/ by
// scripts/generate-downloads.mjs (see the "prebuild" npm script), so runtime
// requests never have to parse the ~59 MB bank_branches.json.
const STATIC_CSV = "/downloads/multisheets-all-india-bank-ifsc.csv";

export async function GET(req: NextRequest) {
  return NextResponse.redirect(new URL(STATIC_CSV, req.url), 308);
}
