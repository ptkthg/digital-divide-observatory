import { ImageResponse } from 'next/og';

export const alt = 'Digital Divide Observatory';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0644c7', color: '#fff', padding: 72 }}>
        <svg width="132" height="132" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="48" r="5" fill="#fff" />
          <g strokeWidth="5" strokeLinecap="round" stroke="#fff">
            <path d="M23.5 39.5A12 12 0 0 1 32 36M32 36A12 12 0 0 1 40.5 39.5" />
            <path d="M16.4 32.4A22 22 0 0 1 32 26" />
            <path d="M32 26A22 22 0 0 1 47.6 32.4" strokeDasharray="1 8" />
            <path d="M9.4 25.4A32 32 0 0 1 32 16" />
            <path d="M32 16A32 32 0 0 1 54.6 25.4" strokeDasharray="0.1 9" />
          </g>
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 108, fontWeight: 900, letterSpacing: -5, lineHeight: 0.96, display: 'flex' }}>Digital Divide</div>
          <div style={{ fontSize: 108, fontWeight: 900, letterSpacing: -5, lineHeight: 0.96, display: 'flex' }}>Observatory</div>
          <div style={{ fontSize: 32, marginTop: 28, display: 'flex' }}>Atlas aberto de acesso à internet · Open atlas of internet access</div>
        </div>
        <div style={{ display: 'flex' }}>
          <div style={{ display: 'flex', background: '#ffcb59', color: '#101112', fontSize: 26, fontWeight: 700, padding: '10px 18px' }}>digital-divide-observatory.vercel.app</div>
        </div>
      </div>
    ),
    size,
  );
}
