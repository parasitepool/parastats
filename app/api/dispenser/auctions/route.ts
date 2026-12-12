import { NextResponse } from 'next/server';
import { fetch } from '@/lib/http-client';
import { cachedJson } from '@/lib/route-cache';

const AUCTIONS_CACHE_TTL_MS = 5_000;

interface AuctionResult {
  ok: boolean;
  status: number;
  body: unknown;
}

// Live auctions only (the dispenser filters to open/extended), so a slot that
// appears here is currently biddable.
export async function GET() {
  try {
    const apiUrl = process.env.DISPENSER_API_URL;
    if (!apiUrl) {
      console.error("Error fetching auctions: No DISPENSER_API_URL defined in env");
      return NextResponse.json({ error: "Failed to fetch auctions" }, { status: 500 });
    }

    const headers: Record<string, string> = {};
    if (process.env.DISPENSER_API_TOKEN) {
      headers['Authorization'] = `Bearer ${process.env.DISPENSER_API_TOKEN}`;
    }

    const result = await cachedJson<AuctionResult>(
      'dispenser:auctions',
      AUCTIONS_CACHE_TTL_MS,
      async () => {
        const response = await fetch(`${apiUrl}/auctions`, { headers });

        if (!response.ok) {
          return {
            ok: false,
            status: response.status,
            body: { error: "Failed to fetch auctions" },
          };
        }

        return { ok: true, status: response.status, body: await response.json() };
      },
      entry => entry.ok,
    );

    return NextResponse.json(result.body, {
      status: result.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error("Error fetching auctions:", error);
    return NextResponse.json(
      { error: "Failed to fetch auctions" },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
