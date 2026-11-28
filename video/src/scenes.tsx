import React from 'react'
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile } from 'remotion'
import {
  AsphaltBg,
  EASE_IO,
  Kicker,
  PaperBg,
  PhoneFrame,
  Rise,
  Stage3D,
  clamp,
  pop,
  ramp,
  useScene,
} from './components'
import { ArgentinaMap } from './ArgentinaMap'
import { HandLayer, HandPath, NumTag, Scrawl, wordFrame as wordFrameExact } from './hand'
import { PaintedWordmark } from './wordmark'
import { C, F, FPS, H, W } from './theme'
import type { LineaPlan } from './timing'

export type SceneProps = { dur: number; line: LineaPlan; lead: number }

const clipStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
}

/** Frame exacto dentro de la escena en que el locutor pronuncia `pattern`. */
function wordFrame(line: LineaPlan, lead: number, pattern: RegExp, fallbackFrac: number, dur: number): number {
  const hit = line.palabras.find((p) => pattern.test(p.w))
  if (!hit) return Math.round(dur * fallbackFrac)
  return Math.max(6, Math.min(dur - 12, lead + Math.round(hit.s * FPS)))
}

/** Escenario elevado centrado (1792x860 con bordes suaves sobre fondo papel, sin recortes). */
const FramedStage: React.FC<{ start?: number; dark?: boolean; children: React.ReactNode }> = ({
  start = 0,
  dark = false,
  children,
}) => {
  const { f } = useScene()
  const s = pop(f, start, 17, 0.85)
  const w = 1664
  const h = Math.round((w * 9) / 16)
  return (
    <AbsoluteFill>
      {dark ? <AsphaltBg /> : <PaperBg tone="crema" />}
      <div
        style={{
          position: 'absolute',
          left: (W - w) / 2,
          top: 42,
          width: w,
          height: h,
          borderRadius: 24,
          overflow: 'hidden',
          background: dark ? C.asfalto : C.papel,
          boxShadow: dark
            ? '0 44px 96px -30px rgba(0,0,0,0.65), 0 0 0 1px rgba(253,251,244,0.12)'
            : '0 44px 96px -36px rgba(13,16,36,0.42), 0 0 0 1px rgba(13,16,36,0.08)',
          transform: `translateY(${(1 - s) * 70}px) scale(${0.96 + 0.04 * s})`,
          opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  )
}

/** Golpe tipográfico animado sobre fondo limpio (sin caracteres IA como —, ·, «»). */
const KineticBeat: React.FC<{
  kicker?: string
  big: string
  italic?: string
  sub?: string
  dark?: boolean
  accentBig?: boolean
  startFrame?: number
}> = ({ kicker, big, italic, sub, dark = true, accentBig = false, startFrame = 0 }) => {
  const { f } = useScene()
  const lf = Math.max(0, f - startFrame)
  const s = pop(lf, 0, 14, 0.55)
  const lineW = ramp(lf, 4, 18)
  const subP = ramp(lf, 7, 16)
  return (
    <AbsoluteFill>
      {dark ? <AsphaltBg /> : <PaperBg tone="crema" />}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 120px 40px',
          textAlign: 'center',
        }}
      >
        {kicker ? (
          <div
            style={{
              font: `600 18px/1 ${F.mono}`,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: dark ? C.ac : C.acInk,
              opacity: ramp(lf, 0, 8),
              marginBottom: 18,
            }}
          >
            {kicker}
          </div>
        ) : null}
        <div
          style={{
            font: `900 156px/0.88 ${F.display}`,
            letterSpacing: '-0.008em',
            textTransform: 'uppercase',
            color: accentBig ? C.ac : dark ? C.papel : C.tinta,
            transform: `scale(${0.9 + 0.1 * s}) translateY(${(1 - s) * 26}px)`,
            opacity: interpolate(s, [0, 0.25], [0, 1], clamp),
            maxWidth: 1620,
          }}
        >
          {big}
        </div>
        {italic ? (
          <div
            style={{
              marginTop: 18,
              font: `600 40px/1.15 ${F.sans}`,
              letterSpacing: '-0.015em',
              color: dark ? C.ac : C.acInk,
              opacity: ramp(lf, 5, 16),
              transform: `translateY(${(1 - ramp(lf, 5, 16)) * 18}px)`,
            }}
          >
            {italic}
          </div>
        ) : null}
        <div style={{ marginTop: 26, width: 110, height: 3, background: C.ac, transform: `scaleX(${lineW})` }} />
        {sub ? (
          <div
            style={{
              marginTop: 22,
              font: `450 28px/1.38 ${F.sans}`,
              color: dark ? 'rgba(253,251,244,0.82)' : C.tinta2,
              maxWidth: 1060,
              opacity: subP,
              transform: `translateY(${(1 - subP) * 14}px)`,
            }}
          >
            {sub}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

// ================================================================== BLOQUE 01 · INTRO EN MODO CLARO (PARALAJE DE OBRAS + $0)
const B01Gancho: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const cut = wordFrame(line, lead, /cu[aá]nto/i, 0.62, dur)
  const dayP = interpolate(f, [2, Math.max(12, cut - 2)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
  const day = Math.max(1, Math.round(dayP * 30))

  if (f < cut) {
    const p1 = pop(f, 0, 14, 0.72)
    const p2 = pop(f, 5, 14, 0.72)
    const p3 = pop(f, 10, 14, 0.72)
    const drift = interpolate(f, [0, cut], [0, -28], clamp)

    return (
      <PaperBg tone="crema">
        {/* Pared crema con 3 cuadros reales colgados con cinta en paralaje */}
        <div
          style={{
            position: 'absolute',
            left: 1120 + drift * 0.5,
            top: 86,
            width: 310,
            padding: 12,
            background: '#fff',
            boxShadow: '0 28px 56px -22px rgba(13,16,36,0.34)',
            transform: `rotate(3.5deg) translateY(${(1 - p2) * 76}px) scale(${0.92 + 0.08 * p2})`,
            opacity: interpolate(p2, [0, 0.3], [0, 0.94], clamp),
          }}
        >
          <Img src={staticFile('obras/vangogh-terraza.jpg')} style={{ width: '100%', display: 'block' }} />
          <div style={{ position: 'absolute', top: -11, left: 28, width: 72, height: 20, background: C.tape, transform: 'rotate(-5deg)' }} />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 1470 + drift * 0.8,
            top: 168,
            width: 340,
            padding: 12,
            background: '#fff',
            boxShadow: '0 28px 56px -22px rgba(13,16,36,0.34)',
            transform: `rotate(-2.5deg) translateY(${(1 - p3) * 86}px) scale(${0.92 + 0.08 * p3})`,
            opacity: interpolate(p3, [0, 0.3], [0, 0.92], clamp),
          }}
        >
          <Img src={staticFile('obras/afklint-retablo.jpg')} style={{ width: '100%', display: 'block' }} />
          <div style={{ position: 'absolute', top: -11, right: 30, width: 72, height: 20, background: C.tape, transform: 'rotate(5deg)' }} />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 990 + drift * 1.1,
            top: 390,
            width: 590,
            padding: 16,
            background: '#fff',
            boxShadow: '0 36px 70px -24px rgba(13,16,36,0.44)',
            transform: `rotate(-1.8deg) translateY(${(1 - p1) * 70}px) scale(${0.92 + 0.08 * p1})`,
            opacity: interpolate(p1, [0, 0.25], [0, 1], clamp),
          }}
        >
          <Img src={staticFile('obras/manet-bar.jpg')} style={{ width: '100%', display: 'block' }} />
          <div style={{ position: 'absolute', top: -13, left: 38, width: 88, height: 24, background: C.tape, transform: 'rotate(-6deg)' }} />
          <div style={{ position: 'absolute', top: -13, right: 38, width: 88, height: 24, background: C.tape, transform: 'rotate(5deg)' }} />
        </div>

        {/* Columna izquierda con reloj de 30 días vivo + titular con pegada en modo claro */}
        <div style={{ position: 'absolute', left: 96, top: 120, width: 840 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ width: 12, height: 12, borderRadius: 99, background: C.acInk }} />
            <span style={{ font: `700 20px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.acInk }}>
              DÍA {String(day).padStart(2, '0')} / 30 EN LA PARED
            </span>
          </div>
          <div style={{ marginTop: 14, width: 420, height: 7, background: 'rgba(13,16,36,0.10)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${Math.round(dayP * 100)}%`, background: C.ac, borderRadius: 99 }} />
          </div>

          <Rise
            text="UNA OBRA COLGADA UN MES."
            at={3}
            stagger={2}
            style={{ marginTop: 46, font: `900 162px/0.86 ${F.display}`, color: C.tinta }}
          />
          <div
            style={{
              marginTop: 26,
              font: `500 38px/1.25 ${F.sans}`,
              color: C.tinta2,
              opacity: ramp(f, 12, 24),
              transform: `translateY(${(1 - ramp(f, 12, 24)) * 18}px)`,
            }}
          >
            En la pared de un bar o una bodega.
          </div>
        </div>
      </PaperBg>
    )
  }

  const lf = f - cut
  const zeroPop = pop(lf, 0, 12, 0.5)
  return (
    <PaperBg tone="crema">
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
        <div
          style={{
            font: `900 540px/0.8 ${F.display}`,
            color: C.ac,
            opacity: 0.34 * zeroPop,
            transform: `scale(${0.86 + 0.14 * zeroPop})`,
          }}
        >
          $0
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 80px 40px' }}>
        <Rise
          text="¿CUÁNTO COBRÓ SU ARTISTA?"
          at={cut}
          stagger={2}
          style={{ font: `900 156px/0.88 ${F.display}`, color: C.tinta, justifyContent: 'center' }}
        />
        <div style={{ marginTop: 22, font: `700 28px/1 ${F.mono}`, letterSpacing: '0.16em', color: C.acInk, opacity: ramp(f, cut + 6, cut + 16) }}>
          TREINTA DÍAS EXPUESTA
        </div>
      </AbsoluteFill>
    </PaperBg>
  )
}

export function getIntroStartFrame(line: LineaPlan, lead: number): number {
  return Math.max(30, lead + Math.round(line.duracion * FPS) + 2)
}

/** 01b: 4 golpes rápidos sincronizados a la palabra -> PaintedWordmark vectorial 30fps. */
const B01Nada: React.FC<SceneProps> = ({ line, lead }) => {
  const { f } = useScene()
  const introStart = getIntroStartFrame(line, lead)

  if (f >= introStart) {
    return (
      <PaperBg tone="crema">
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: 70 }}>
          <PaintedWordmark at={introStart + 2} width={1280} />
        </AbsoluteFill>
      </PaperBg>
    )
  }

  const b1 = wordFrame(line, lead, /peso/i, 0.25, introStart)
  const b2 = wordFrame(line, lead, /contrato/i, 0.50, introStart)
  const b3 = wordFrame(line, lead, /registro/i, 0.74, introStart)

  if (f < b1) return <KineticBeat big="NADA." italic="Cero pesos" accentBig startFrame={0} />
  if (f < b2) return <KineticBeat kicker="01" big="NI UN PESO." dark={false} startFrame={b1} />
  if (f < b3) return <KineticBeat kicker="02" big="NI UN CONTRATO." dark startFrame={b2} />
  return <KineticBeat kicker="03" big="NI UN REGISTRO." accentBig startFrame={b3} />
}

/** 01c: Hero vivo de MURO a pantalla completa (caída de obras sobre la pared). */
const B01Muro: React.FC<SceneProps> = () => (
  <AbsoluteFill style={{ background: C.crema }}>
    <OffthreadVideo src={staticFile('clips/intro.mp4')} muted playbackRate={0.85} startFrom={108} style={clipStyle} />
  </AbsoluteFill>
)

// ================================================================== BLOQUE 02 · LA IDEA (CUADRO + 3 VALORES)
/** 02a: El cuadro arranca centrado en la pared, se corre a la izquierda y salen los 3 valores a mano alzada. */
const B02TresNumeros: React.FC<SceneProps> = ({ line, lead }) => {
  const { f } = useScene()
  const tObra = Math.max(0, lead - 6)
  const tPrecio = wordFrameExact(line, lead, 'precio', 46)
  const tAlq = wordFrameExact(line, lead, 'alquiler', 82)
  const tDep = wordFrameExact(line, lead, 'deposito', 118)
  const tJoin = tDep + 30
  const po = pop(f, tObra, 14, 0.7)
  const slide = ramp(f, tPrecio - 22, tPrecio + 4)

  return (
    <PaperBg tone="crema">
      {/* La obra pegada en la pared con cinta: arranca al centro y se hace a un lado para los 3 números */}
      <div
        style={{
          position: 'absolute',
          left: 130 + (1 - slide) * 330,
          top: 226 - (1 - slide) * 26,
          width: 600 + (1 - slide) * 120,
          padding: 16,
          background: '#fff',
          boxShadow: '0 30px 50px -26px rgba(13,16,36,.6)',
          transform: `rotate(-2.4deg) scale(${0.9 + 0.1 * po})`,
          opacity: interpolate(po, [0, 0.25], [0, 1], clamp),
        }}
      >
        <Img src={staticFile('obras/manet-bar.jpg')} style={{ width: '100%', display: 'block' }} />
        <div style={{ position: 'absolute', top: -14, left: 40, width: 96, height: 26, background: C.tape, transform: 'rotate(-6deg)' }} />
        <div style={{ position: 'absolute', top: -14, right: 40, width: 96, height: 26, background: C.tape, transform: 'rotate(5deg)' }} />
      </div>

      {/* Trazos a mano desde la obra hacia cada uno de los 3 valores */}
      <HandLayer>
        <HandPath d="M742 356 C 860 306, 980 226, 1090 212" at={tPrecio - 4} len={20} />
        <HandPath d="M744 476 C 880 496, 1020 496, 1140 500" at={tAlq - 4} len={20} />
        <HandPath d="M738 596 C 860 676, 980 746, 1100 762" at={tDep - 4} len={20} />
        {/* Llave final que une precio de venta y alquiler diario */}
        <HandPath d="M1680 238 C 1790 276, 1800 416, 1690 496" at={tJoin} len={22} color={C.acInk} w={5.5} />
      </HandLayer>

      <NumTag label="Precio de venta" value="300" unit="XLM" note="Lo fija el artista" at={tPrecio} x={1100} y={120} rot={1.2} />
      <NumTag label="Alquiler por día" value="3" unit="XLM / día" note="Corre mientras cuelga" at={tAlq} x={1150} y={395} rot={-1.4} />
      <NumTag label="Depósito en garantía" value="40" unit="XLM" note="Vuelve si todo sale bien" at={tDep} x={1110} y={655} rot={0.9} />

      <Scrawl at={tJoin + 8} x={1700} y={314} size={40} rot={-5}>
        100 días
      </Scrawl>
      <Scrawl at={tJoin + 16} x={1700} y={368} size={40} rot={-3}>
        y es suya
      </Scrawl>
    </PaperBg>
  )
}

/** 02b: Escenario 3D elevado de #como (4 pasos en Stellar). */
const B02Colgar: React.FC<SceneProps> = () => (
  <PaperBg tone="crema">
    <div style={{ position: 'absolute', left: 72, top: 190, width: 470 }}>
      <Kicker at={2}>CONTRATO EN STELLAR</Kicker>
      <Rise text="COLGÁ EN TU PARED." at={5} style={{ marginTop: 22, font: `900 124px/0.9 ${F.display}`, color: C.tinta }} />
      <Rise text="Garantía y días prepagos" at={14} style={{ marginTop: 18, font: `600 34px/1.18 ${F.sans}`, color: C.acInk }} />
    </div>
    <Stage3D width={1260} left={596} top={118} at={2}>
      <OffthreadVideo src={staticFile('clips/como.mp4')} muted style={clipStyle} />
    </Stage3D>
  </PaperBg>
)

/** 02c: Reloj de días vivo (alquiler sube y descuenta del precio final en espejo) -> "MENOS EL ARTE." -> "HASTA AHORA." */
const B02Cuotas: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const tDesc = wordFrameExact(line, lead, 'mismo', Math.round(dur * 0.28))
  const c1 = wordFrame(line, lead, /^En$/i, 0.56, dur)
  const tMenos = wordFrameExact(line, lead, 'menos', Math.round(dur * 0.78))
  const c2 = wordFrame(line, lead, /Hasta/i, 0.88, dur)

  if (f < c1) {
    const p = ramp(f, Math.max(4, lead), Math.max(24, c1 - 12), EASE_IO)
    const dia = Math.max(1, Math.round(p * 100))
    const cobrado = dia * 3
    const restante = Math.max(0, 300 - cobrado)
    const artPop = pop(f, 0, 14, 0.7)
    const descPop = pop(f, tDesc - 6, 13, 0.6)

    return (
      <PaperBg tone="crema">
        {/* Obra colgada a la izquierda + contador de días + barra de progreso */}
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 154,
            width: 560,
            transform: `scale(${0.92 + 0.08 * artPop})`,
            opacity: interpolate(artPop, [0, 0.25], [0, 1], clamp),
          }}
        >
          <div
            style={{
              padding: 16,
              background: '#fff',
              boxShadow: '0 30px 54px -26px rgba(13,16,36,0.52)',
              transform: 'rotate(-1.8deg)',
              position: 'relative',
            }}
          >
            <Img src={staticFile('obras/manet-bar.jpg')} style={{ width: '100%', display: 'block' }} />
            <div style={{ position: 'absolute', top: -13, left: 38, width: 92, height: 24, background: C.tape, transform: 'rotate(-5deg)' }} />
            <div style={{ position: 'absolute', top: -13, right: 38, width: 92, height: 24, background: C.tape, transform: 'rotate(5deg)' }} />
          </div>

          {/* Barra de días colgada */}
          <div style={{ marginTop: 42 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ font: `600 19px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.gris }}>
                TIEMPO EN LA PARED
              </span>
              <span style={{ font: `900 54px/0.9 ${F.display}`, color: C.tinta }}>
                DÍA {String(dia).padStart(2, '0')} <span style={{ color: C.gris, fontSize: 32 }}>/ 100</span>
              </span>
            </div>
            <div style={{ marginTop: 14, height: 14, width: '100%', background: 'rgba(13,16,36,0.10)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${dia}%`, background: C.ac, borderRadius: 99 }} />
            </div>
          </div>
        </div>

        {/* Trazos a mano conectando la obra con ambos contadores */}
        <HandLayer>
          <HandPath d="M700 320 C 810 290, 900 260, 990 256" at={4} len={18} />
          <HandPath d="M700 450 C 820 510, 900 560, 990 572" at={tDesc - 8} len={18} color={C.acInk} />
        </HandLayer>

        {/* Contadores en espejo: sube alquiler para el artista / baja saldo del precio final */}
        <div style={{ position: 'absolute', left: 1010, top: 158, width: 780 }}>
          <div
            style={{
              padding: '26px 34px 28px',
              background: C.papel,
              borderRadius: 6,
              boxShadow: '0 24px 44px -22px rgba(13,16,36,0.38)',
              borderLeft: `6px solid ${C.asfalto}`,
            }}
          >
            <div style={{ font: `600 18px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.gris }}>
              ALQUILER COBRADO POR EL ARTISTA
            </div>
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'baseline', gap: 14 }}>
              <span style={{ font: `900 116px/0.88 ${F.display}`, color: C.tinta }}>+{cobrado}</span>
              <span style={{ font: `700 36px/1 ${F.display}`, color: C.acInk }}>XLM</span>
            </div>
            <div style={{ marginTop: 10, font: `450 23px/1.3 ${F.sans}`, color: C.tinta2 }}>
              Se devenga automáticamente cada día colgada
            </div>
          </div>

          <div
            style={{
              marginTop: 34,
              padding: '26px 34px 28px',
              background: C.papel,
              borderRadius: 6,
              boxShadow: '0 24px 44px -22px rgba(13,16,36,0.38)',
              borderLeft: `6px solid ${C.ac}`,
              transform: `translateY(${(1 - descPop) * 32}px) scale(${0.96 + 0.04 * descPop})`,
              opacity: interpolate(descPop, [0, 0.3], [0, 1], clamp),
            }}
          >
            <div style={{ font: `600 18px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.acInk }}>
              SALDO RESTANTE DEL PRECIO FINAL
            </div>
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'baseline', gap: 14 }}>
              <span style={{ font: `900 116px/0.88 ${F.display}`, color: restante === 0 ? C.acInk : C.tinta }}>
                {restante}
              </span>
              <span style={{ font: `700 36px/1 ${F.display}`, color: C.gris }}>XLM</span>
              {restante === 0 ? (
                <span
                  style={{
                    marginLeft: 18,
                    padding: '8px 16px',
                    borderRadius: 99,
                    background: C.ac,
                    font: `700 20px/1 ${F.mono}`,
                    letterSpacing: '0.08em',
                    color: C.tinta,
                  }}
                >
                  100% PAGADA
                </span>
              ) : null}
            </div>
            <div style={{ marginTop: 10, font: `450 23px/1.3 ${F.sans}`, color: C.tinta2 }}>
              Cada alquiler descuenta como cuota del valor de venta
            </div>
          </div>
        </div>
      </PaperBg>
    )
  }

  if (f < c2) {
    const lf = f - c1
    const sTop = pop(lf, 0, 14, 0.6)
    const sMenos = pop(f, tMenos, 13, 0.55)
    return (
      <AsphaltBg>
        <AbsoluteFill style={{ padding: '0 140px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div
            style={{
              font: `900 110px/0.94 ${F.display}`,
              color: 'rgba(253,251,244,0.88)',
              transform: `translateY(${(1 - sTop) * 28}px)`,
              opacity: interpolate(sTop, [0, 0.3], [0, 1], clamp),
            }}
          >
            EN ARGENTINA TODO SE COMPRA EN CUOTAS.
          </div>
          <div
            style={{
              marginTop: 22,
              font: `900 164px/0.88 ${F.display}`,
              color: C.ac,
              transform: `scale(${0.92 + 0.08 * sMenos}) translateY(${(1 - sMenos) * 26}px)`,
              transformOrigin: 'left center',
              opacity: interpolate(sMenos, [0, 0.25], [0, 1], clamp),
            }}
          >
            MENOS EL ARTE.
          </div>
        </AbsoluteFill>
      </AsphaltBg>
    )
  }

  return (
    <>
      <KineticBeat big="HASTA AHORA." italic="Cada día cuenta como cuota" dark={false} startFrame={c2} />
      <Sequence from={c2} durationInFrames={45} name="chime-cuotas">
        <Audio src={staticFile('sfx/chime.mp3')} volume={0.32} />
      </Sequence>
    </>
  )
}

// ================================================================== BLOQUE 03 · VALIDACIÓN LAURA ZAPATA (MAPA ARGENTINA -> CITA)
const B03Laura: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const c1 = wordFrame(line, lead, /confirm[oó]/i, 0.38, dur)

  if (f < c1) {
    const p = pop(f, 0, 13, 0.55)
    return (
      <PaperBg tone="crema">
        <div style={{ position: 'absolute', left: 0, top: 0 }}>
          <ArgentinaMap start={0} zoomAt={14} zoomDur={42} />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 820,
            top: 120,
            bottom: 140,
            width: 1,
            background: 'rgba(13,16,36,0.12)',
          }}
        />

        <div style={{ position: 'absolute', left: 900, top: 235, width: 910 }}>
          <Kicker at={2}>VALIDACIÓN REAL EN ARGENTINA</Kicker>
          <div
            style={{
              marginTop: 22,
              font: `900 162px/0.86 ${F.display}`,
              color: C.tinta,
              transform: `scale(${0.92 + 0.08 * p})`,
              transformOrigin: 'left center',
            }}
          >
            LAURA ZAPATA
          </div>
          <div style={{ marginTop: 22, font: `600 34px/1.25 ${F.sans}`, color: C.tinta2 }}>
            Artista visual con taller propio en Resistencia, Chaco.
          </div>
          <div style={{ marginTop: 22, width: 120, height: 4, background: C.ac }} />
        </div>
      </PaperBg>
    )
  }

  const lf = f - c1
  const p = ramp(lf, 0, 12)
  return (
    <PaperBg tone="crema">
      <AbsoluteFill style={{ padding: '110px 140px 130px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ font: `600 18px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.acInk, marginBottom: 24 }}>
          ENTREVISTA REAL CON LAURA ZAPATA · RESISTENCIA, CHACO
        </div>
        <div
          style={{
            font: `400 72px/1.15 ${F.serif}`,
            fontStyle: 'italic',
            color: C.tinta,
            opacity: p,
            transform: `translateY(${(1 - p) * 20}px)`,
          }}
        >
          &ldquo;La usaría así como está... Es una manera de ir pagándola cuando quizás no cuenta con todo el dinero junto y le gusta.&rdquo;
        </div>
        <div style={{ marginTop: 34, width: 320, height: 4, background: C.ac, transformOrigin: 'left', transform: `scaleX(${ramp(lf, 12, 34)})` }} />
      </AbsoluteFill>
    </PaperBg>
  )
}

// ================================================================== BLOQUE 04 · DEMO EN VIVO (CARGA REAL + GALERÍA CON GRÁFICO + LIQUIDACIÓN ESTILO SEGUNDO 20)
const B04Publicar: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const cut = wordFrame(line, lead, /pared/i, 0.56, dur)

  if (f < cut) {
    return (
      <AbsoluteFill style={{ background: C.crema }}>
        <OffthreadVideo src={staticFile('clips/publicar_live.mp4')} muted playbackRate={1.08} style={clipStyle} />
      </AbsoluteFill>
    )
  }

  // Galería en vivo + tarjeta editorial con gráfico creciente en tiempo real
  const lf = f - cut
  const gP = ramp(lf, 6, Math.max(36, dur - cut - 10), EASE_IO)
  const cardS = pop(lf, 4, 14, 0.65)
  const xlmNow = Math.round(18 + gP * 162)
  const dayNow = Math.round(6 + gP * 54)

  return (
    <AbsoluteFill style={{ background: C.asfalto }}>
      <OffthreadVideo src={staticFile('clips/pared.mp4')} muted style={clipStyle} />

      <div
        style={{
          position: 'absolute',
          right: 64,
          bottom: 108,
          width: 440,
          padding: '22px 26px 24px',
          background: C.papel,
          borderRadius: 6,
          boxShadow: '0 28px 60px -18px rgba(13,16,36,0.65)',
          transform: `rotate(1.1deg) translateY(${(1 - cardS) * 32}px)`,
          opacity: interpolate(cardS, [0, 0.3], [0, 1], clamp),
        }}
      >
        <div style={{ position: 'absolute', top: -11, left: 32, width: 78, height: 22, background: C.tape, transform: 'rotate(-4deg)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ font: `600 14px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.gris }}>
            ALQUILER EN TIEMPO REAL
          </span>
          <span style={{ font: `700 15px/1 ${F.mono}`, color: C.acInk }}>DÍA {dayNow}</span>
        </div>
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ font: `900 68px/0.9 ${F.display}`, color: C.tinta }}>+{xlmNow}</span>
          <span style={{ font: `700 26px/1 ${F.display}`, color: C.acInk }}>XLM</span>
        </div>
        <svg viewBox="0 0 388 92" width={388} height={92} style={{ marginTop: 10, display: 'block', overflow: 'visible' }}>
          <line x1={0} y1={84} x2={388} y2={84} stroke="rgba(13,16,36,0.12)" strokeWidth={1.5} />
          <path
            d="M 4 82 C 90 76, 175 56, 260 36 S 345 14, 384 6"
            fill="none"
            stroke={C.acInk}
            strokeWidth={4}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - gP}
          />
          <circle cx={4 + gP * 380} cy={82 - gP * 76} r={6} fill={C.asfalto} opacity={gP > 0.05 ? 1 : 0} />
        </svg>
      </div>
    </AbsoluteFill>
  )
}

const B04Ficha: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const cut = wordFrame(line, lead, /Cualquiera/i, 0.64, dur)

  if (f < cut) {
    const sc = interpolate(f, [0, cut], [1.0, 1.03], clamp)
    return (
      <AbsoluteFill style={{ background: C.crema, overflow: 'hidden' }}>
        <OffthreadVideo src={staticFile('clips/obra0.mp4')} muted style={{ ...clipStyle, transform: `scale(${sc})` }} />
      </AbsoluteFill>
    )
  }

  // Liquidación en estilo editorial de papel + cinta + trazos a mano (como el segundo 20)
  const lf = f - cut
  const s1 = pop(lf, 0, 13, 0.6)
  const s2 = pop(lf, 12, 13, 0.6)
  const s3 = pop(lf, 24, 13, 0.6)
  const flow = ramp(lf, 8, 42, EASE_IO)
  const cobrado = Math.round(flow * 45)
  const restante = 300 - cobrado

  return (
    <PaperBg tone="crema">
      <div style={{ position: 'absolute', left: 110, top: 108 }}>
        <Kicker at={cut}>LIQUIDACIÓN ON-CHAIN EN TESTNET</Kicker>
        <div style={{ marginTop: 14, font: `900 104px/0.9 ${F.display}`, color: C.tinta }}>
          COBRO DIRECTO AL ARTISTA.
        </div>
      </div>

      <HandLayer>
        <HandPath d="M 605 460 C 680 420, 740 420, 810 460" at={cut + 8} len={20} color={C.acInk} w={4.5} />
        <HandPath d="M 786 446 L 812 460 L 784 472" at={cut + 26} len={8} color={C.acInk} w={4.5} />
        <HandPath d="M 1295 460 C 1365 495, 1410 515, 1455 545" at={cut + 20} len={20} color={C.tinta} w={4} />
      </HandLayer>

      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 345,
          width: 485,
          padding: '28px 34px 30px',
          background: C.asfalto,
          borderRadius: 4,
          boxShadow: '0 26px 48px -22px rgba(13,16,36,0.48)',
          transform: `rotate(-1.5deg) translateY(${(1 - s1) * 32}px)`,
          opacity: interpolate(s1, [0, 0.3], [0, 1], clamp),
        }}
      >
        <div style={{ position: 'absolute', top: -11, left: 32, width: 84, height: 22, background: C.tape, transform: 'rotate(-4deg)' }} />
        <div style={{ font: `600 17px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.ac }}>01 CONTRATO EN STELLAR</div>
        <div style={{ marginTop: 12, font: `900 72px/0.9 ${F.display}`, color: C.papel }}>CLAIM LIBRE</div>
        <div style={{ marginTop: 12, font: `450 23px/1.32 ${F.sans}`, color: 'rgba(253,251,244,0.80)' }}>
          Cualquiera puede activar la liquidación acumulada.
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 820,
          top: 325,
          width: 470,
          padding: '28px 34px 30px',
          background: C.papel,
          borderRadius: 4,
          boxShadow: '0 24px 44px -22px rgba(13,16,36,0.42)',
          transform: `rotate(1.2deg) translateY(${(1 - s2) * 32}px)`,
          opacity: interpolate(s2, [0, 0.3], [0, 1], clamp),
        }}
      >
        <div style={{ position: 'absolute', top: -11, left: 28, width: 78, height: 22, background: C.tape, transform: 'rotate(3deg)' }} />
        <div style={{ font: `600 17px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.gris }}>02 DIRECTO AL ARTISTA</div>
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ font: `900 100px/0.9 ${F.display}`, color: C.tinta }}>+{cobrado}</span>
          <span style={{ font: `700 32px/1 ${F.display}`, color: C.acInk }}>XLM</span>
        </div>
        <div style={{ marginTop: 8, font: `450 22px/1.3 ${F.sans}`, color: C.tinta2 }}>
          Sin intermediarios ni comisiones ocultas.
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 1330,
          top: 545,
          width: 480,
          padding: '28px 34px 30px',
          background: C.papel,
          borderRadius: 4,
          boxShadow: '0 24px 44px -22px rgba(13,16,36,0.42)',
          transform: `rotate(-1.1deg) translateY(${(1 - s3) * 32}px)`,
          opacity: interpolate(s3, [0, 0.3], [0, 1], clamp),
        }}
      >
        <div style={{ position: 'absolute', top: -11, right: 32, width: 78, height: 22, background: C.tape, transform: 'rotate(-5deg)' }} />
        <div style={{ font: `600 17px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.acInk }}>03 BAJA EL SALDO FINAL</div>
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ font: `900 100px/0.9 ${F.display}`, color: C.tinta }}>{restante}</span>
          <span style={{ font: `700 32px/1 ${F.display}`, color: C.gris }}>XLM</span>
        </div>
        <div style={{ marginTop: 8, font: `450 22px/1.3 ${F.sans}`, color: C.tinta2 }}>
          Cada cobro descuenta del precio de compra.
        </div>
      </div>
    </PaperBg>
  )
}

// ================================================================== BLOQUE 05 · CARTELA QR + TEST REAL EN TESTNET (SIN CAMBIO BRUSCO DE FONDO)
const B05Cartela: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const c1 = wordFrame(line, lead, /Cualquier/i, 0.32, dur)
  const c2 = wordFrame(line, lead, /instalar|invitado/i, 0.68, dur)

  if (f < c1) {
    return (
      <AbsoluteFill style={{ background: C.crema }}>
        <Img src={staticFile('capturas/cartela_wall.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
    )
  }

  const lf = f - c1
  const s = pop(lf, 0, 13, 0.6)
  const guestPop = pop(f, c2, 13, 0.6)

  return (
    <PaperBg tone="crema">
      <div style={{ position: 'absolute', left: 108, top: 185, width: 920 }}>
        <Kicker at={c1}>PRUEBA REAL EN STELLAR TESTNET</Kicker>
        <Rise
          text="ESCANEÁ EN EL BAR."
          at={c1 + 3}
          style={{ marginTop: 20, font: `900 132px/0.88 ${F.display}`, color: C.tinta }}
        />
        <div style={{ marginTop: 20, font: `600 32px/1.28 ${F.sans}`, color: C.tinta2, opacity: ramp(lf, 10, 22) }}>
          Elegís el monto y dejás una propina real directo al artista.
        </div>

        <div
          style={{
            marginTop: 46,
            width: 740,
            padding: '26px 32px',
            background: C.papel,
            borderRadius: 4,
            boxShadow: '0 22px 44px -20px rgba(13,16,36,0.34)',
            borderLeft: `5px solid ${C.ac}`,
            transform: `rotate(-0.8deg) translateY(${(1 - guestPop) * 28}px)`,
            opacity: interpolate(guestPop, [0, 0.3], [0, 1], clamp),
            position: 'relative',
          }}
        >
          <div style={{ position: 'absolute', top: -10, left: 28, width: 74, height: 20, background: C.tape, transform: 'rotate(-4deg)' }} />
          <div style={{ font: `700 16px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.acInk }}>
            MODO INVITADO · FRIENDBOT EN TESTNET
          </div>
          <div style={{ marginTop: 10, font: `700 30px/1.18 ${F.sans}`, color: C.tinta }}>
            Sin instalar nada ni crear wallet.
          </div>
          <div style={{ marginTop: 6, font: `450 22px/1.35 ${F.sans}`, color: C.tinta2 }}>
            Cuenta temporal fondeada al instante en el navegador y confirmada on-chain.
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', right: 170, top: 96, transform: `translateY(${(1 - s) * 80}px)` }}>
        <PhoneFrame height={830}>
          <Sequence from={c1} layout="none">
            <OffthreadVideo
              src={staticFile('clips/propina_mobile.mp4')}
              muted
              playbackRate={0.62}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </Sequence>
        </PhoneFrame>
      </div>
    </PaperBg>
  )
}

const B05Curriculum: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const c1 = wordFrame(line, lead, /confirma/i, 0.36, dur)
  const c2 = wordFrame(line, lead, /curr[ií]culum|exposici[oó]n/i, 0.68, dur)

  if (f < c1) {
    return (
      <FramedStage start={0}>
        <Img src={staticFile('capturas/obra1_cv.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </FramedStage>
    )
  }

  if (f < c2) {
    const lf = f - c1
    const s = pop(lf, 0, 13, 0.6)
    return (
      <AsphaltBg>
        <div style={{ position: 'absolute', left: 130, top: 140 }}>
          <Kicker at={c1} dark>
            DEVOLUCIÓN LIMPIA
          </Kicker>
          <div style={{ marginTop: 18, font: `900 126px/0.88 ${F.display}`, color: C.ac }}>
            DEPÓSITO DEVUELTO.
          </div>
          <div style={{ marginTop: 18, font: `500 30px/1.3 ${F.sans}`, color: 'rgba(253,251,244,0.82)' }}>
            El artista confirma la recepción y el contrato libera la garantía al espacio.
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 160,
            top: 520,
            width: 480,
            padding: '28px 34px',
            borderRadius: 14,
            background: 'rgba(253,251,244,0.08)',
            border: '1px solid rgba(253,251,244,0.18)',
            transform: `scale(${0.92 + 0.08 * s})`,
          }}
        >
          <div style={{ font: `600 17px/1 ${F.mono}`, color: C.ac }}>GARANTÍA RETENIDA</div>
          <div style={{ marginTop: 12, font: `900 72px/0.9 ${F.display}`, color: C.papel }}>40 XLM</div>
        </div>

        <HandLayer>
          <HandPath d="M 670 600 C 830 530, 1020 530, 1180 600" at={c1 + 6} len={22} color={C.ac} w={5.5} />
          <HandPath d="M 1152 580 L 1184 600 L 1150 614" at={c1 + 26} len={8} color={C.ac} w={5.5} />
        </HandLayer>

        <div
          style={{
            position: 'absolute',
            left: 1210,
            top: 520,
            width: 540,
            padding: '28px 34px',
            borderRadius: 14,
            background: 'rgba(235,213,128,0.12)',
            border: `1.5px solid ${C.ac}`,
            opacity: ramp(lf, 18, 30),
          }}
        >
          <div style={{ font: `600 17px/1 ${F.mono}`, color: C.ac }}>VUELVE AL ESPACIO</div>
          <div style={{ marginTop: 12, font: `900 72px/0.9 ${F.display}`, color: C.ac }}>CONFIRMADO</div>
        </div>
      </AsphaltBg>
    )
  }

  const lf = f - c2
  const cardPop = pop(lf, 0, 14, 0.65)
  return (
    <PaperBg tone="crema">
      <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 140px 60px' }}>
        <div
          style={{
            width: 1180,
            padding: '54px 64px',
            background: C.papel,
            borderRadius: 8,
            boxShadow: '0 32px 70px -28px rgba(13,16,36,0.38)',
            borderLeft: `8px solid ${C.asfalto}`,
            transform: `scale(${0.92 + 0.08 * cardPop}) rotate(-0.6deg)`,
            opacity: interpolate(cardPop, [0, 0.3], [0, 1], clamp),
            position: 'relative',
          }}
        >
          <div style={{ position: 'absolute', top: -14, left: 48, width: 104, height: 26, background: C.tape, transform: 'rotate(-4deg)' }} />
          <div style={{ font: `600 18px/1 ${F.mono}`, letterSpacing: '0.16em', color: C.acInk }}>
            REGISTRO PERMANENTE EN CADENA
          </div>
          <div style={{ marginTop: 18, font: `900 116px/0.9 ${F.display}`, color: C.tinta }}>
            CURRÍCULUM INMUTABLE.
          </div>
          <div style={{ marginTop: 18, font: `500 30px/1.3 ${F.sans}`, color: C.tinta2 }}>
            Cada exposición y devolución queda certificada para siempre. Nadie la puede borrar ni editar.
          </div>
        </div>
      </AbsoluteFill>
    </PaperBg>
  )
}

// ================================================================== BLOQUE 06 · EVIDENCIA + ARQUITECTURA
const B06Evidencia: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const cut = wordFrame(line, lead, /Expert/i, 0.45, dur)
  if (f < cut) {
    return (
      <AbsoluteFill style={{ background: C.asfalto }}>
        <Img src={staticFile('capturas/evidencia.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
    )
  }
  return (
    <FramedStage start={cut} dark>
      <Img src={staticFile('capturas/stellar_expert.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </FramedStage>
  )
}

/** Hub editorial de Stellar: tarjeta central oscura con logo Stellar + 4 tarjetas con cinta conectadas. */
const B06Arquitectura: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const t1 = Math.max(8, wordFrameExact(line, lead, 'comisiones', 12))
  const t2 = Math.max(t1 + 14, wordFrameExact(line, lead, 'contrato', Math.round(dur * 0.34)))
  const t3 = Math.max(t2 + 14, wordFrameExact(line, lead, 'diario', Math.round(dur * 0.56)))
  const t4 = Math.max(t3 + 14, wordFrameExact(line, lead, 'validamos', Math.round(dur * 0.74)))

  const hubPop = pop(f, 0, 14, 0.7)
  const cards = [
    {
      at: t1,
      x: 112,
      y: 120,
      rot: -1.4,
      kicker: 'POR QUÉ STELLAR',
      title: 'Fracción de centavo',
      sub: 'Cobrar por día es viable',
      path: 'M 728 345 C 670 300, 625 270, 560 250',
      dot: [728, 345] as const,
    },
    {
      at: t2,
      x: 1310,
      y: 120,
      rot: 1.2,
      kicker: 'CONTRATO PROPIO',
      title: 'Alquiler a cuotas',
      sub: 'Depósito y currículum en cadena',
      path: 'M 1192 345 C 1245 300, 1275 270, 1310 250',
      dot: [1192, 345] as const,
    },
    {
      at: t3,
      x: 112,
      y: 610,
      rot: 1.1,
      kicker: 'SIN FRICCIÓN',
      title: 'Sin hitos ni NFTs',
      sub: 'Pensado para alquiler diario continuo',
      path: 'M 728 635 C 670 675, 625 705, 560 725',
      dot: [728, 635] as const,
    },
    {
      at: t4,
      x: 1310,
      y: 610,
      rot: -1.3,
      kicker: 'RESPALDO',
      title: '41 tests',
      sub: 'y una auditoría de seguridad',
      path: 'M 1192 635 C 1245 675, 1275 705, 1310 725',
      dot: [1192, 635] as const,
    },
  ]

  return (
    <PaperBg tone="crema">
      {/* Líneas doradas conectando el hub central con cada tarjeta */}
      <HandLayer>
        {cards.map((c, i) => (
          <React.Fragment key={i}>
            <HandPath d={c.path} at={c.at - 4} len={18} color={C.acInk} w={3.5} />
            <circle
              cx={c.dot[0]}
              cy={c.dot[1]}
              r={6}
              fill={C.acInk}
              stroke={C.papel}
              strokeWidth={2.5}
              opacity={ramp(f, c.at - 4, c.at + 4)}
            />
          </React.Fragment>
        ))}
      </HandLayer>

      {/* Tarjeta central oscura con logo de Stellar + 2 cintas */}
      <div
        style={{
          position: 'absolute',
          left: 730,
          top: 285,
          width: 460,
          padding: '38px 40px 42px',
          background: C.asfalto,
          borderRadius: 4,
          boxShadow: '0 34px 72px -24px rgba(13,16,36,0.55)',
          transform: `rotate(-1.2deg) scale(${0.92 + 0.08 * hubPop})`,
          opacity: interpolate(hubPop, [0, 0.25], [0, 1], clamp),
          zIndex: 8,
        }}
      >
        <div style={{ position: 'absolute', top: -12, left: 36, width: 88, height: 24, background: C.tape, transform: 'rotate(-4deg)' }} />
        <div style={{ position: 'absolute', top: -12, right: 36, width: 88, height: 24, background: C.tape, transform: 'rotate(5deg)' }} />

        {/* Logo minimalista de Stellar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <svg viewBox="0 0 32 32" width={34} height={34} fill="none">
            <circle cx={16} cy={16} r={9.5} stroke={C.ac} strokeWidth={2.4} />
            <line x1={3} y1={21.5} x2={29} y2={8.5} stroke={C.ac} strokeWidth={2.4} strokeLinecap="round" />
            <line x1={3} y1={26.5} x2={29} y2={13.5} stroke={C.ac} strokeWidth={2.4} strokeLinecap="round" />
          </svg>
          <span style={{ font: `600 16px/1.2 ${F.mono}`, letterSpacing: '0.16em', color: C.ac }}>
            STELLAR · TESTNET
          </span>
        </div>

        <div style={{ marginTop: 22, font: `900 104px/0.86 ${F.display}`, color: C.papel }}>
          EL
          <br />
          CONTRATO
        </div>
        <div style={{ marginTop: 18, font: `450 24px/1.32 ${F.sans}`, color: 'rgba(253,251,244,0.82)' }}>
          Custodia el depósito y el prepago, sin plataforma en el medio.
        </div>
      </div>

      {/* 4 tarjetas blancas con cinta en las esquinas */}
      {cards.map((c, i) => {
        const s = pop(f, c.at, 13, 0.6)
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: c.x,
              top: c.y,
              width: 490,
              padding: '26px 32px 28px',
              background: C.papel,
              borderRadius: 4,
              boxShadow: '0 24px 46px -22px rgba(13,16,36,0.40)',
              transform: `rotate(${c.rot}deg) translateY(${(1 - s) * 28}px) scale(${0.94 + 0.06 * s})`,
              opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
              zIndex: 10,
            }}
          >
            <div style={{ position: 'absolute', top: -11, left: 28, width: 76, height: 22, background: C.tape, transform: 'rotate(-4deg)' }} />
            <div style={{ font: `600 16px/1 ${F.mono}`, letterSpacing: '0.14em', color: C.gris }}>{c.kicker}</div>
            <div style={{ marginTop: 10, font: `900 66px/0.92 ${F.display}`, color: C.tinta }}>{c.title}</div>
            <div style={{ marginTop: 10, font: `450 24px/1.3 ${F.sans}`, color: C.tinta2 }}>{c.sub}</div>
          </div>
        )
      })}

      <Sequence from={t4} durationInFrames={50} name="chime-sec">
        <Audio src={staticFile('sfx/chime.mp3')} volume={0.32} />
      </Sequence>
    </PaperBg>
  )
}

// ================================================================== BLOQUE 07 · PORCENTAJES (0% -> 1-2%) + OUTRO MURO
const B07Cierre: React.FC<SceneProps> = ({ dur, line, lead }) => {
  const { f } = useScene()
  const c1 = wordFrame(line, lead, /hacia|producci[oó]n/i, 0.24, dur)
  const c2 = wordFrame(line, lead, /Somos/i, 0.54, dur)

  if (f < c2) {
    // Misma pantalla crema continua: tarjeta 0% -> flecha curva dorada -> tarjeta 1-2%
    const sLeft = pop(f, 0, 14, 0.65)
    const sRight = pop(f, c1, 14, 0.65)
    return (
      <PaperBg tone="crema">
        <HandLayer>
          <HandPath d="M 856 490 C 920 448, 985 448, 1046 486" at={c1 - 4} len={18} color={C.acInk} w={4.5} />
          <HandPath d="M 1018 468 L 1048 486 L 1018 504" at={c1 + 12} len={8} color={C.acInk} w={4.5} />
        </HandLayer>

        {/* Tarjeta izquierda: 0% hoy en Testnet */}
        <div
          style={{
            position: 'absolute',
            left: 220,
            top: 310,
            width: 620,
            padding: '38px 44px 42px',
            background: C.papel,
            borderRadius: 4,
            boxShadow: '0 28px 54px -24px rgba(13,16,36,0.42)',
            transform: `rotate(-1.4deg) translateY(${(1 - sLeft) * 34}px) scale(${0.94 + 0.06 * sLeft})`,
            opacity: interpolate(sLeft, [0, 0.3], [0, 1], clamp),
          }}
        >
          <div style={{ position: 'absolute', top: -12, left: 36, width: 88, height: 24, background: C.tape, transform: 'rotate(-4deg)' }} />
          <div style={{ font: `600 18px/1 ${F.mono}`, letterSpacing: '0.16em', color: C.gris }}>
            HOY · MVP EN TESTNET
          </div>
          <div style={{ marginTop: 14, font: `900 186px/0.86 ${F.display}`, color: C.tinta }}>0 %</div>
          <div style={{ marginTop: 14, font: `500 28px/1.25 ${F.sans}`, color: C.tinta2 }}>
            de comisión
          </div>
        </div>

        {/* Tarjeta derecha: 1-2% en producción */}
        <div
          style={{
            position: 'absolute',
            left: 1060,
            top: 335,
            width: 650,
            padding: '38px 44px 42px',
            background: C.papel,
            borderRadius: 4,
            boxShadow: '0 28px 54px -24px rgba(13,16,36,0.42)',
            transform: `rotate(1.1deg) translateY(${(1 - sRight) * 34}px) scale(${0.94 + 0.06 * sRight})`,
            opacity: interpolate(sRight, [0, 0.3], [0, 1], clamp),
          }}
        >
          <div style={{ position: 'absolute', top: -12, left: 36, width: 88, height: 24, background: C.tape, transform: 'rotate(3deg)' }} />
          <div style={{ font: `600 18px/1 ${F.mono}`, letterSpacing: '0.16em', color: C.gris }}>
            EN PRODUCCIÓN
          </div>
          <div style={{ marginTop: 14, font: `900 186px/0.86 ${F.display}`, color: C.tinta }}>1–2 %</div>
          <div style={{ marginTop: 14, font: `500 28px/1.25 ${F.sans}`, color: C.tinta2 }}>
            solo cuando una obra se vende
          </div>
        </div>
      </PaperBg>
    )
  }

  // Cierre editorial 100 % Muro: papel crema, Retablo n.º 1 de Hilma af Klint,
  // logotipo MURO pintándose a pincel con chorreados, barra dorada y lema.
  const lf = f - c2
  const artS = pop(lf, 0, 14, 0.7)
  const bar = ramp(lf, 24, 40)

  return (
    <PaperBg tone="crema">
      <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 120px 60px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 84 }}>
          {/* Retablo de Hilma af Klint enmarcado con física spring */}
          <div
            style={{
              width: 340,
              background: C.papel,
              padding: 14,
              border: `6px solid ${C.asfalto}`,
              boxShadow: '0 36px 80px -24px rgba(13,16,36,0.45)',
              transform: `scale(${0.86 + 0.14 * artS}) rotate(${(1 - artS) * -8 - 1.5}deg)`,
              opacity: interpolate(artS, [0, 0.3], [0, 1], clamp),
            }}
          >
            <Img src={staticFile('obras/afklint-retablo.jpg')} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>

          {/* Wordmark MURO pintado a pincel + lema animado */}
          <div style={{ width: 920 }}>
            <PaintedWordmark at={c2} width={760} style={{ display: 'block', marginBottom: -36 }} />
            <div style={{ marginTop: 14, height: 8, width: 420, background: C.ac, transformOrigin: 'left', transform: `scaleX(${bar})` }} />
            <Rise
              text="La obra cobra por día. Si se enamoran, es suya."
              at={c2 + 28}
              stagger={3}
              style={{ marginTop: 28, font: `600 44px/1.16 ${F.sans}`, letterSpacing: '-0.02em', color: C.tinta }}
            />
            <div
              style={{
                marginTop: 30,
                display: 'flex',
                gap: 28,
                font: `600 22px/1 ${F.mono}`,
                letterSpacing: '0.08em',
                color: C.tinta2,
                opacity: ramp(lf, 38, 52),
              }}
            >
              <span style={{ color: C.tinta }}>muro.asymmetric.com.ar</span>
              <span>FLAT STELLAR 2026</span>
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <Sequence from={c2 + 4} durationInFrames={60} name="chime-outro">
        <Audio src={staticFile('sfx/chime.mp3')} volume={0.38} />
      </Sequence>
    </PaperBg>
  )
}

export const SCENES: Record<string, React.FC<SceneProps>> = {
  b01_gancho: B01Gancho,
  b01_nada: B01Nada,
  b01_muro: B01Muro,
  b02_tres_numeros: B02TresNumeros,
  b02_colgar: B02Colgar,
  b02_cuotas: B02Cuotas,
  b03_laura: B03Laura,
  b04_publicar: B04Publicar,
  b04_ficha: B04Ficha,
  b05_cartela: B05Cartela,
  b05_curriculum: B05Curriculum,
  b06_evidencia: B06Evidencia,
  b06_arquitectura: B06Arquitectura,
  b07_cierre: B07Cierre,
}
