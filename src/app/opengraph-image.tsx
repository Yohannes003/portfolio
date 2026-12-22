import { ImageResponse } from 'next/og';
import { PROFILE } from '@/data/portfolio';

export const alt = PROFILE.fullTitle;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#090B0E',
          color: '#F1F5F9',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: 21,
            color: '#94A3B8',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: 999, background: '#2DD4BF' }} />
          <span>{`${PROFILE.role} · ${PROFILE.location}`}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: 960 }}>
          <div style={{ display: 'flex', fontSize: 92, fontWeight: 600, lineHeight: 0.98, letterSpacing: '-0.03em' }}>
            {PROFILE.name}
          </div>
          <div style={{ display: 'flex', fontSize: 34, color: '#2DD4BF', lineHeight: 1.35, fontStyle: 'italic' }}>
            Backend systems that actually run in production.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 20,
            color: '#94A3B8',
            borderTop: '1px solid #1F242D',
            paddingTop: '24px',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <span>INSA · BLULABS · Turing · Revelo</span>
          <span>5+ yrs · 5 hospitals · 10k+/min</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
