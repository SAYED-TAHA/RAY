import { NextResponse } from 'next/server';

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

const svg = (width: number, height: number, label: string) => {
  const safeLabel = label.replace(/[<>]/g, '');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f3f4f6" />
      <stop offset="100%" stop-color="#e5e7eb" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)" />
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" fill="none" stroke="#d1d5db" />
  <g fill="#6b7280" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto" text-anchor="middle">
    <text x="${Math.round(width / 2)}" y="${Math.round(height / 2)}" font-size="${Math.max(12, Math.round(Math.min(width, height) / 10))}" font-weight="700">${safeLabel}</text>
  </g>
</svg>`;
};

export async function GET(
  _request: Request,
  { params }: { params: { width: string; height: string } }
) {
  const width = clamp(Number(params.width) || 300, 20, 4000);
  const height = clamp(Number(params.height) || 300, 20, 4000);

  const body = svg(width, height, `${width}x${height}`);

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, immutable',
    },
  });
}
