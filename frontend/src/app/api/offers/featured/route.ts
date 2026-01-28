import { NextResponse } from 'next/server';

const normalizeBaseUrl = (url: string) => url.replace(/\/api\/?$/, '').replace(/\/$/, '');

const getBackendBaseUrl = () => {
  return normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:5000');
};

export async function GET() {
  const baseUrl = getBackendBaseUrl();

  try {
    const upstream = await fetch(`${baseUrl}/api/offers/featured`, {
      headers: {
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (upstream.ok) {
      const data = await upstream.json();
      return NextResponse.json(data);
    }

    return NextResponse.json([], { status: 200 });
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
