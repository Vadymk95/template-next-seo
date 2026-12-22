import { NextResponse } from 'next/server';

export async function GET(): Promise<NextResponse> {
    const health = {
        status: 'ok',
        timestamp: new Date().toISOString()
    };

    // No `Cache-Control`: a CDN that caches this would answer "ok" for a dead origin.
    return NextResponse.json(health, { status: 200 });
}
