import { ImageResponse } from 'next/og';

export const runtime = 'edge';

// Square PNG app icons generated from the RegenX logo, for the installable app (PWA).
// URLs: /icons/192, /icons/512, /icons/180 (Apple)
export async function GET(req: Request, { params }: { params: { size: string } }) {
  const allowed = [180, 192, 512];
  const n = Number(params.size);
  const size = allowed.includes(n) ? n : 192;
  const logo = new URL('/logo%20RengenX.png', req.url).toString();
  // The logo image has grey side bars: crop to the central area on a black square
  const scale = (0.96 * size) / 800;
  const w = Math.round(987 * scale);
  const h = Math.round(585 * scale);
  const left = Math.round(size / 2 - 500 * scale);
  const top = Math.round(size / 2 - 285 * scale);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', overflow: 'hidden', background: '#000000' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={w} height={h} alt="RegenX" style={{ position: 'absolute', left, top }} />
      </div>
    ),
    {
      width: size,
      height: size,
      headers: { 'Cache-Control': 'public, max-age=86400, immutable' },
    }
  );
}
