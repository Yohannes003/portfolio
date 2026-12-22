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
          background: '#050507',
          color: '#EEF0F5',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: 21,
            color: '#A2AABA',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div style={{ width: 10, height: 10, borderRadius: 999, background: '#B9B6FF' }} />
          <span>{`${PROFILE.role} · ${PROFILE.location}`}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: 960 }}>
          <div style={{ display: 'flex', fontSize: 92, fontWeight: 600, lineHeight: 0.98, letterSpacing: '-0.03em' }}>
            {PROFILE.name}
          </div>
          <div style={{ display: 'flex', fontSize: 34, color: '#B9B6FF', lineHeight: 1.35 }}>
            Backend systems that actually run in production.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 20,
            color: '#A2AABA',
            borderTop: '1px solid #272D3A',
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
