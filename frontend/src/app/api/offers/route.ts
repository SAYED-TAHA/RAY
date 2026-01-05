import { NextResponse } from 'next/server';

const normalizeBaseUrl = (url: string) => url.replace(/\/api\/?$/, '').replace(/\/$/, '');

const getBackendBaseUrl = () => {
  return normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:5000');
};

export async function GET() {
  const baseUrl = getBackendBaseUrl();

  try {
    const upstream = await fetch(`${baseUrl}/api/offers`, {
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

export async function POST(request: Request) {
  const baseUrl = getBackendBaseUrl();

  try {
    const body = await request.text();
    const upstream = await fetch(`${baseUrl}/api/offers`, {
      method: 'POST',
      headers: {
        'Content-Type': request.headers.get('content-type') || 'application/json',
        Accept: 'application/json',
        Authorization: request.headers.get('authorization') || '',
      },
      body,
    });

    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'application/json',
      },
    });
  } catch {
    return NextResponse.json({ message: 'Upstream error' }, { status: 502 });
  }
}
