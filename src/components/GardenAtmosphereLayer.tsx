import React from 'react';
import { MenuMode, SeasonMode } from '../data/lingkarHidupData';

interface GardenAtmosphereLayerProps {
  menuMode: MenuMode;
  season?: SeasonMode;
  paused?: boolean;
}

interface MoteSpec {
  left: string;
  top: string;
  size: number;
  dur: string;
  delay: string;
  dx: string;
  opacity: number;
  shape: 'circle' | 'leaf';
}

const MOTES: MoteSpec[] = [
  { left: '8%', top: '76%', size: 6, dur: '13s', delay: '-2s', dx: '28px', opacity: 0.48, shape: 'circle' },
  { left: '15%', top: '42%', size: 8, dur: '16s', delay: '-7s', dx: '-18px', opacity: 0.36, shape: 'leaf' },
  { left: '22%', top: '66%', size: 5, dur: '12s', delay: '-4s', dx: '22px', opacity: 0.52, shape: 'circle' },
  { left: '29%', top: '28%', size: 7, dur: '15s', delay: '-9s', dx: '32px', opacity: 0.34, shape: 'circle' },
  { left: '36%', top: '82%', size: 9, dur: '17s', delay: '-1s', dx: '-24px', opacity: 0.42, shape: 'leaf' },
  { left: '44%', top: '54%', size: 5, dur: '11s', delay: '-6s', dx: '18px', opacity: 0.5, shape: 'circle' },
  { left: '51%', top: '72%', size: 6, dur: '14s', delay: '-11s', dx: '26px', opacity: 0.46, shape: 'circle' },
  { left: '58%', top: '36%', size: 8, dur: '16s', delay: '-3s', dx: '-20px', opacity: 0.38, shape: 'leaf' },
  { left: '64%', top: '84%', size: 5, dur: '12s', delay: '-8s', dx: '30px', opacity: 0.52, shape: 'circle' },
  { left: '71%', top: '48%', size: 7, dur: '15s', delay: '-5s', dx: '16px', opacity: 0.42, shape: 'circle' },
  { left: '78%', top: '78%', size: 9, dur: '18s', delay: '-12s', dx: '-28px', opacity: 0.36, shape: 'leaf' },
  { left: '84%', top: '32%', size: 5, dur: '13s', delay: '-4s', dx: '20px', opacity: 0.48, shape: 'circle' },
  { left: '91%', top: '64%', size: 7, dur: '15s', delay: '-10s', dx: '-22px', opacity: 0.4, shape: 'circle' },
  { left: '12%', top: '20%', size: 6, dur: '14s', delay: '-6s', dx: '24px', opacity: 0.38, shape: 'circle' },
  { left: '48%', top: '22%', size: 7, dur: '16s', delay: '-2s', dx: '-18px', opacity: 0.34, shape: 'leaf' },
  { left: '67%', top: '18%', size: 5, dur: '12s', delay: '-9s', dx: '22px', opacity: 0.44, shape: 'circle' },
  { left: '88%', top: '86%', size: 6, dur: '14s', delay: '-3s', dx: '-16px', opacity: 0.46, shape: 'circle' },
  { left: '3%', top: '52%', size: 8, dur: '17s', delay: '-7s', dx: '26px', opacity: 0.36, shape: 'leaf' },
];

const RAYS = [
  { left: '6%', width: '16vw', angle: '21deg', dur: '11s', delay: '-2s' },
  { left: '28%', width: '22vw', angle: '23deg', dur: '14s', delay: '-6s' },
  { left: '54%', width: '18vw', angle: '20deg', dur: '12s', delay: '-4s' },
  { left: '76%', width: '15vw', angle: '22deg', dur: '15s', delay: '-8s' },
];

interface ModeWeatherTheme {
  rayColor: string;
  rayOpacity: number;
  particleColors: [string, string, string];
  tintBg: string;
  motionClass: 'garden-mote-rise' | 'garden-mote-dew';
}

const WEATHER_BY_MODE: Record<MenuMode, ModeWeatherTheme> = {
  jelajah: {
    rayColor: 'rgba(251, 225, 185, 0.42)',
    rayOpacity: 0.72,
    particleColors: ['var(--sky-3)', 'var(--garden-leaf-light)', 'var(--garden-grass)'],
    tintBg: 'transparent',
    motionClass: 'garden-mote-rise',
  },
  konsep: {
    rayColor: 'rgba(251, 225, 185, 0.45)',
    rayOpacity: 0.78,
    particleColors: ['var(--sky-3)', 'var(--accent-konsep)', 'var(--garden-leaf-light)'],
    tintBg: 'rgba(180, 88, 47, 0.04)',
    motionClass: 'garden-mote-rise',
  },
  kait: {
    rayColor: 'rgba(214, 242, 106, 0.14)',
    rayOpacity: 0.48,
    particleColors: ['var(--accent-kait-hi)', 'var(--flow-air)', 'var(--garden-leaf-light)'],
    tintBg: 'rgba(15, 42, 33, 0.16)',
    motionClass: 'garden-mote-rise',
  },
  solusi: {
    rayColor: 'rgba(217, 105, 74, 0.22)',
    rayOpacity: 0.62,
    particleColors: ['var(--accent-solusi)', 'var(--sky-3)', 'var(--garden-leaf-light)'],
    tintBg: 'rgba(217, 105, 74, 0.05)',
    motionClass: 'garden-mote-rise',
  },
  lanjut: {
    rayColor: 'rgba(158, 207, 224, 0.36)',
    rayOpacity: 0.66,
    particleColors: ['var(--sky-1)', 'var(--accent-lanjut)', 'var(--garden-leaf-light)'],
    tintBg: 'rgba(61, 134, 168, 0.05)',
    motionClass: 'garden-mote-dew',
  },
  agrowisata: {
    rayColor: 'rgba(251, 225, 185, 0.46)',
    rayOpacity: 0.78,
    particleColors: ['var(--sky-3)', 'var(--green-main)', 'var(--garden-grass)'],
    tintBg: 'rgba(47, 107, 74, 0.03)',
    motionClass: 'garden-mote-rise',
  },
};

export const GardenAtmosphereLayer: React.FC<GardenAtmosphereLayerProps> = ({
  menuMode,
  season = 'pagi',
  paused = false,
}) => {
  const theme = WEATHER_BY_MODE[menuMode];
  const effectiveMotion =
    season === 'hujan' ? 'garden-mote-dew' : theme.motionClass;
  const effectiveRayOpacity =
    season === 'hujan'
      ? theme.rayOpacity * 0.45
      : season === 'kemarau'
        ? Math.min(0.92, theme.rayOpacity + 0.14)
        : theme.rayOpacity;
  const effectiveTint =
    season === 'hujan' && menuMode === 'jelajah'
      ? 'rgba(47, 166, 204, 0.06)'
      : season === 'kemarau' && menuMode === 'jelajah'
        ? 'rgba(244, 201, 160, 0.08)'
        : theme.tintBg;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[2] pointer-events-none overflow-hidden transition-colors duration-700"
      style={{
        backgroundColor: effectiveTint,
        opacity: paused ? 0.25 : 1,
      }}
    >
      {/* Gentle Diagonal Morning Sun Rays */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{ opacity: effectiveRayOpacity }}
      >
        {RAYS.map((ray, idx) => (
          <div
            key={idx}
            className="absolute -top-[18%] h-[136%] origin-top"
            style={{
              left: ray.left,
              width: ray.width,
              transform: `rotate(${ray.angle})`,
            }}
          >
            <div
              className="garden-ray w-full h-full"
              style={
                {
                  background: `linear-gradient(180deg, ${theme.rayColor} 0%, rgba(251, 225, 185, 0.08) 58%, transparent 100%)`,
                  filter: 'blur(18px)',
                  '--ray-dur': ray.dur,
                  '--ray-delay': ray.delay,
                } as React.CSSProperties
              }
            />
          </div>
        ))}
      </div>

      {/* Subtle Floating Organic Particles */}
      {MOTES.map((m, idx) => {
        const color =
          season === 'hujan' && idx % 2 === 0
            ? 'var(--sky-1)'
            : theme.particleColors[idx % theme.particleColors.length];
        const isKaitFirefly = menuMode === 'kait' && idx % 3 === 0;
        return (
          <span
            key={idx}
            className={`absolute block transition-colors duration-700 ${effectiveMotion}`}
            style={
              {
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height:
                  m.shape === 'leaf' && effectiveMotion === 'garden-mote-rise'
                    ? `${Math.round(m.size * 1.45)}px`
                    : `${m.size}px`,
                borderRadius:
                  m.shape === 'leaf' && effectiveMotion === 'garden-mote-rise'
                    ? '70% 10% 70% 10%'
                    : '9999px',
                backgroundColor: color,
                boxShadow: isKaitFirefly
                  ? '0 0 10px rgba(214, 242, 106, 0.75)'
                  : `0 0 6px ${color}`,
                filter: 'blur(0.4px)',
                '--mote-dur': m.dur,
                '--mote-delay': m.delay,
                '--mote-dx': m.dx,
                '--mote-opacity': isKaitFirefly
                  ? Math.min(0.75, m.opacity + 0.2)
                  : m.opacity,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
};
