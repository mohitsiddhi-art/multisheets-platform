// Build-time generator for the bulk CSV downloads.
// Reads the (large) source JSON datasets once at build time and writes static
// CSV files into public/downloads/, so runtime requests never have to parse a
// 34–59 MB JSON file. Run automatically via the "prebuild" npm script.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dataDir = path.join(root, "src", "data");
const outDir = path.join(root, "public", "downloads");

function escapeCsv(val) {
  if (val === null || val === undefined) return '""';
  return `"${String(val).replace(/"/g, '""')}"`;
}

function toCsv(headers, rows) {
  return "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
}

function writeCsv(fileName, content) {
  fs.writeFileSync(path.join(outDir, fileName), content);
  const mb = (Buffer.byteLength(content) / (1024 * 1024)).toFixed(1);
  console.log(`[generate-downloads] wrote public/downloads/${fileName} (${mb} MB)`);
}

function readJson(fileName) {
  const raw = fs.readFileSync(path.join(dataDir, fileName), "utf-8");
  return JSON.parse(raw);
}

fs.mkdirSync(outDir, { recursive: true });

// ── Pincodes ─────────────────────────────────────────────────────────────────
{
  const records = readJson("pincodes.json");
  const headers = ["Pincode", "Office Name", "District", "State", "Delivery Status", "Office Type", "Circle"];
  const rows = records.map((r) =>
    [
      escapeCsv(r.pincode || r.Pincode || r.pin),
      escapeCsv(r.office_name || r.officename),
      escapeCsv(r.district || ""),
      escapeCsv(r.state || ""),
      escapeCsv(r.delivery || r.delivery_status || ""),
      escapeCsv(r.office_type || ""),
      escapeCsv(r.circle || ""),
    ].join(",")
  );
  writeCsv("multisheets-all-india-pincodes.csv", toCsv(headers, rows));
}

// ── Bank IFSC ────────────────────────────────────────────────────────────────
{
  const records = readJson("bank_branches.json");
  const headers = ["IFSC", "Bank Name", "Branch", "MICR", "City", "State", "Address", "Contact"];
  const rows = records.map((r) =>
    [
      escapeCsv(r.ifsc || r.IFSC || r.ifsc_code),
      escapeCsv(r.bank || r.Bank || r.BANK_NAME || r.bank_name),
      escapeCsv(r.branch || r.Branch || r.branch_name || ""),
      escapeCsv(r.micr || ""),
      escapeCsv(r.city || ""),
      escapeCsv(r.state || ""),
      escapeCsv(r.address || ""),
      escapeCsv(r.contact || ""),
    ].join(",")
  );
  writeCsv("multisheets-all-india-bank-ifsc.csv", toCsv(headers, rows));
}

console.log("[generate-downloads] done.");
