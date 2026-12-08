import { NextResponse } from 'next/server';
import { searchDirectories } from '@/lib/dataService';

const MIN_QUERY_LENGTH = 2;
const MAX_QUERY_LENGTH = 60;
const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 20;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get('q');

  if (!raw) return NextResponse.json([]);

  // Cap query length so an oversized query can never drive a full unbounded scan.
  const q = raw.trim().slice(0, MAX_QUERY_LENGTH);
  if (q.length < MIN_QUERY_LENGTH) return NextResponse.json([]);

  // Clamp the result limit too.
  const rawLimit = Number.parseInt(searchParams.get('limit') ?? '', 10);
  const limit = Number.isFinite(rawLimit)
    ? Math.min(Math.max(rawLimit, 1), MAX_LIMIT)
    : DEFAULT_LIMIT;

  const results = await searchDirectories(q, limit);
  return NextResponse.json(results);
}
