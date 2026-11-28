import React from 'react'
import { Easing, interpolate } from 'remotion'
import { ARG_PROVS, RESISTENCIA } from './argentinaPaths'
import { C, F } from './theme'
import { clamp, pop, ramp, useScene } from './components'

/**
 * Mapa geográfico real de Argentina (datos oficiales IGN, 23 provincias)
 * con zoom cinematográfico suave hacia Resistencia, Chaco.
 */
export const ArgentinaMap: React.FC<{ start?: number; zoomAt?: number; zoomDur?: number }> = ({
  start = 0,
  zoomAt = 16,
  zoomDur = 44,
}) => {
  const { f } = useScene()
  const lf = Math.max(0, f - start)
  const draw = ramp(lf, 0, 18)
  const z = interpolate(lf, [zoomAt, zoomAt + zoomDur], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  })

  // Zoom suave desde Argentina completa hacia Chaco / Resistencia
  const scale = 1 + z * 2.35
  const tx = z * -70
  const ty = z * 115

  const pinPop = pop(lf, zoomAt + 14, 14, 0.55)
  const pulse = ((lf - (zoomAt + 14)) % 42) / 42
  const showPulse = lf >= zoomAt + 14

  return (
    <div
      style={{
        position: 'relative',
        width: 820,
        height: 1080,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(65% 55% at 50% 34%, rgba(235,213,128,0.22) 0%, rgba(247,242,228,0) 72%)',
        }}
      />

      <svg
        viewBox="0 0 560 980"
        width={820}
        height={1080}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          transformOrigin: `${(RESISTENCIA.x / 560) * 100}% ${(RESISTENCIA.y / 980) * 100}%`,
        }}
      >
        <defs>
          <filter id="argShadow" x="-15%" y="-10%" width="130%" height="125%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0d1024" floodOpacity="0.14" />
          </filter>
        </defs>

        {/* Líneas cartográficas muy sutiles */}
        {[140, 280, 420, 560, 700, 840].map((y) => (
          <line key={y} x1={-120} y1={y} x2={680} y2={y} stroke="rgba(13,16,36,0.045)" strokeWidth={0.8} />
        ))}
        {[120, 240, 360, 480].map((x) => (
          <line key={x} x1={x} y1={-80} x2={x} y2={1060} stroke="rgba(13,16,36,0.045)" strokeWidth={0.8} />
        ))}

        {/* Provincias reales de Argentina */}
        <g filter="url(#argShadow)" opacity={draw}>
          {ARG_PROVS.filter((p) => !p.chaco).map((p) => (
            <path
              key={p.name}
              d={p.d}
              fill={C.papel}
              stroke="rgba(13,16,36,0.20)"
              strokeWidth={0.9}
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Provincia del Chaco resaltada con su contorno real exacto */}
        {ARG_PROVS.filter((p) => p.chaco).map((p) => (
          <path
            key={p.name}
            d={p.d}
            fill={C.ac}
            fillOpacity={0.62 + z * 0.34}
            stroke={C.asfalto}
            strokeWidth={1.1}
            strokeLinejoin="round"
            opacity={ramp(lf, 8, 22)}
          />
        ))}

        {/* Ondas suaves en Resistencia */}
        {showPulse ? (
          <>
            <circle
              cx={RESISTENCIA.x}
              cy={RESISTENCIA.y}
              r={3 + pulse * 22}
              fill="none"
              stroke={C.acInk}
              strokeWidth={1.1}
              opacity={(1 - pulse) * 0.7}
            />
            <circle
              cx={RESISTENCIA.x}
              cy={RESISTENCIA.y}
              r={3 + ((pulse + 0.5) % 1) * 22}
              fill="none"
              stroke={C.acInk}
              strokeWidth={0.8}
              opacity={(1 - ((pulse + 0.5) % 1)) * 0.42}
            />
          </>
        ) : null}

        {/* Pin exacto de Resistencia */}
        <circle cx={RESISTENCIA.x} cy={RESISTENCIA.y} r={4.2 * pinPop} fill={C.asfalto} />
        <circle cx={RESISTENCIA.x} cy={RESISTENCIA.y} r={1.7 * pinPop} fill={C.ac} />
      </svg>

      {/* Etiqueta editorial limpia */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          bottom: 92,
          padding: '16px 22px',
          background: 'rgba(253,251,244,0.94)',
          borderLeft: `4px solid ${C.asfalto}`,
          boxShadow: '0 16px 36px -14px rgba(13,16,36,0.20)',
          opacity: ramp(lf, zoomAt + 14, zoomAt + 28),
          transform: `translateY(${(1 - ramp(lf, zoomAt + 14, zoomAt + 28)) * 16}px)`,
        }}
      >
        <div style={{ font: `600 14px/1 ${F.mono}`, letterSpacing: '0.16em', color: C.acInk }}>
          CHACO · ARGENTINA
        </div>
        <div style={{ marginTop: 6, font: `700 28px/1.05 ${F.sans}`, color: C.tinta }}>
          Resistencia
        </div>
      </div>
    </div>
  )
}
