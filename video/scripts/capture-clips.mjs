// Graba clips de video NÍTIDOS 1920x1080 (sin pixelado VP8) usando CDP Page.startScreencast
// en JPEG calidad 96 directo del compositor de Chromium -> H.264 CRF 14 a 30 fps reales.
// Uso: node scripts/capture-clips.mjs [url] [only=intro,pregunta,...]
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

const APP = (process.argv[2] && !process.argv[2].startsWith('only=') ? process.argv[2] : 'https://muro.asymmetric.com.ar/').replace(/\/$/, '')
const ONLY = (process.argv.find((a) => a.startsWith('only=')) ?? '').replace('only=', '').split(',').filter(Boolean)
const OUT = resolve(new URL('../public/clips', import.meta.url).pathname)
const TMP = resolve(new URL('../out/raw-frames', import.meta.url).pathname)
const want = (n) => !ONLY.length || ONLY.includes(n)

mkdirSync(OUT, { recursive: true })
mkdirSync(TMP, { recursive: true })

const CHROME = process.env.CHROME_BIN || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`,
].find((p) => existsSync(p))

const browser = await chromium.launch({
  executablePath: CHROME || undefined,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu-sandbox'],
})

/** Graba frames JPEG 96% de alta nitidez desde el compositor de Chrome con timestamps reales
 *  y arma un MP4 @ 30fps con CRF 14 (texto 100 % nítido, cero pixelado). */
async function recordSharpClip(name, fn, opts = {}) {
  const vw = opts.width ?? 1920
  const vh = opts.height ?? 1080
  const dpr = opts.dpr ?? 1
  const outW = vw * dpr
  const outH = vh * dpr
  const dir = resolve(TMP, name)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })

  const ctx = await browser.newContext({
    viewport: { width: vw, height: vh },
    deviceScaleFactor: dpr,
    reducedMotion: 'no-preference',
    locale: 'es-AR',
  })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)

  const frames = []
  let recording = false
  let idx = 0

  cdp.on('Page.screencastFrame', async (ev) => {
    try {
      await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId })
    } catch {}
    if (!recording) return
    const ts = ev.metadata?.timestamp ?? performance.now() / 1000
    const file = resolve(dir, `${String(idx++).padStart(5, '0')}.jpg`)
    writeFileSync(file, Buffer.from(ev.data, 'base64'))
    frames.push({ file, ts })
  })

  const startRec = async () => {
    recording = true
    await cdp.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 96,
      maxWidth: outW,
      maxHeight: outH,
      everyNthFrame: 1,
    })
  }

  const stopRec = async () => {
    recording = false
    try { await cdp.send('Page.stopScreencast') } catch {}
  }

  await fn(page, startRec, stopRec)
  await stopRec()
  await ctx.close()

  if (frames.length < 2) {
    console.log(`  [warn] ${name}: muy pocos frames (${frames.length})`)
    return
  }

  // Crear concat demuxer con duraciones reales de cada frame -> 30 fps exactos
  let concat = ''
  for (let i = 0; i < frames.length; i++) {
    const dt = i < frames.length - 1
      ? Math.max(0.016, Math.min(0.6, frames[i + 1].ts - frames[i].ts))
      : 0.4
    concat += `file '${frames[i].file}'\nduration ${dt.toFixed(4)}\n`
  }
  concat += `file '${frames[frames.length - 1].file}'\n`
  const listFile = resolve(dir, 'list.txt')
  writeFileSync(listFile, concat)

  const mp4 = resolve(OUT, `${name}.mp4`)
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', listFile,
      '-fps_mode', 'cfr',
      '-r', '30',
      '-vf', `scale=${outW}:${outH}:flags=lanczos`,
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '14',
      '-pix_fmt', 'yuv420p',
      '-an',
      mp4,
    ],
    { stdio: 'ignore' },
  )
  console.log(`  [sharp ${outW}x${outH}] ${name}.mp4 (${frames.length} frames capturados)`)
}

async function smoothScroll(page, y0, y1, durMs) {
  await page.evaluate(
    ({ y0, y1, durMs }) =>
      new Promise((res) => {
        window.scrollTo({ top: y0, behavior: 'instant' })
        const t0 = performance.now()
        const step = (now) => {
          const p = Math.min(1, (now - t0) / durMs)
          const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
          window.scrollTo({ top: y0 + (y1 - y0) * e, behavior: 'instant' })
          if (p < 1) requestAnimationFrame(step)
          else res()
        }
        requestAnimationFrame(step)
      }),
    { y0, y1, durMs },
  )
}

// 1. Intro real pincelada MURO + entrada del Hero (pre-calentar caché para 0 lag y 0 salto)
if (want('intro')) {
  await recordSharpClip('intro', async (page, startRec) => {
    // Pre-cargar fuentes e imágenes en caché del navegador
    await page.goto(APP + '/', { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    await startRec()
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(5200)
    await page.mouse.move(1120, 480, { steps: 24 })
    await page.waitForTimeout(400)
    await page.mouse.move(1480, 420, { steps: 26 })
    await page.waitForTimeout(400)
    await page.mouse.move(980, 660, { steps: 24 })
    await page.waitForTimeout(500)
  })
}

// 2. #pregunta
if (want('pregunta')) {
  await recordSharpClip('pregunta', async (page, startRec) => {
    await page.goto(APP + '/', { waitUntil: 'networkidle' })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(900)
    const top = await page.evaluate(() => {
      const el = document.querySelector('#pregunta')
      return el ? el.getBoundingClientRect().top + window.scrollY : 1100
    })
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.max(0, top - 120))
    await page.waitForTimeout(400)
    await startRec()
    await smoothScroll(page, Math.max(0, top - 120), top + 200, 4600)
    await page.waitForTimeout(600)
  })
}

// 3. #como
if (want('como')) {
  await recordSharpClip('como', async (page, startRec) => {
    await page.goto(APP + '/', { waitUntil: 'networkidle' })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(900)
    const b = await page.evaluate(() => {
      const el = document.querySelector('#como')
      if (!el) return { top: 2200, h: 1800 }
      const r = el.getBoundingClientRect()
      return { top: r.top + window.scrollY, h: r.height }
    })
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), b.top)
    await page.waitForTimeout(400)
    await startRec()
    await smoothScroll(page, b.top, b.top + Math.max(900, b.h - 980), 6200)
    await page.waitForTimeout(600)
  })
}

// 4. #cuotas (simulador encuadrado desde el titular completo)
if (want('cuotas')) {
  await recordSharpClip('cuotas', async (page, startRec) => {
    await page.goto(APP + '/', { waitUntil: 'networkidle' })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(900)
    await page.evaluate(() => document.querySelector('#cuotas')?.scrollIntoView({ behavior: 'instant', block: 'start' }))
    await page.waitForTimeout(500)
    await startRec()
    await page.evaluate(
      () =>
        new Promise((res) => {
          const inputs = [...document.querySelectorAll('#cuotas input[type="range"]')]
          const slider = inputs[inputs.length - 1] || inputs[0]
          if (!slider) return res()
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
          const t0 = performance.now()
          const dur = 5000
          let last = -1
          const step = (now) => {
            const p = Math.min(1, (now - t0) / dur)
            const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
            const v = Math.round(40 + e * 60)
            if (v !== last) {
              last = v
              setter?.call(slider, String(v))
              slider.dispatchEvent(new Event('input', { bubbles: true }))
              slider.dispatchEvent(new Event('change', { bubbles: true }))
            }
            if (p < 1) requestAnimationFrame(step)
            else res()
          }
          requestAnimationFrame(step)
        }),
    )
    await page.waitForTimeout(1000)
  })
}

// 5. #pared (scroll horizontal)
if (want('pared')) {
  await recordSharpClip('pared', async (page, startRec) => {
    await page.goto(APP + '/', { waitUntil: 'networkidle' })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(900)
    const b = await page.evaluate(() => {
      const el = document.querySelector('#pared')
      if (!el) return { top: 4500, maxScroll: 1200 }
      const r = el.getBoundingClientRect()
      return { top: r.top + window.scrollY + 30, maxScroll: Math.max(500, r.height - window.innerHeight - 100) }
    })
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), b.top)
    await page.waitForTimeout(400)
    await startRec()
    await smoothScroll(page, b.top, b.top + b.maxScroll, 6200)
    await page.waitForTimeout(600)
  })
}

// 6. /#/obra/0 (Manet con lupa 2.6×)
if (want('obra0')) {
  await recordSharpClip('obra0', async (page, startRec) => {
    await page.goto(APP + '/#/obra/0', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1600)
    const box = await page.evaluate(() => {
      const img = document.querySelector('.stage img, main img')
      if (!img) return { x: 220, y: 220, w: 680, h: 520 }
      const r = img.getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height }
    })
    await startRec()
    await page.mouse.move(box.x + box.w * 0.24, box.y + box.h * 0.46, { steps: 18 })
    await page.waitForTimeout(300)
    await page.mouse.move(box.x + box.w * 0.54, box.y + box.h * 0.34, { steps: 40 })
    await page.waitForTimeout(250)
    await page.mouse.move(box.x + box.w * 0.72, box.y + box.h * 0.56, { steps: 40 })
    await page.waitForTimeout(250)
    await page.mouse.move(box.x + box.w * 0.44, box.y + box.h * 0.62, { steps: 36 })
    await page.waitForTimeout(800)
  })
}

// 7. /#/publicar en vivo: carga real campo por campo de una obra distinta + vista previa en tiempo real
if (want('publicar_live')) {
  await recordSharpClip('publicar_live', async (page, startRec) => {
    await page.goto(APP + '/#/publicar', { waitUntil: 'networkidle' })
    await page.waitForTimeout(800)
    await startRec()
    await page.waitForTimeout(350)
    // Escribir en vivo los datos de una obra distinta (se ven cargarse letra por letra en la vista previa!)
    const textInputs = page.locator('form.pub-form input:not([type="number"])')
    await textInputs.nth(0).click()
    await textInputs.nth(0).type('Selva de noche', { delay: 55 })
    await textInputs.nth(1).click()
    await textInputs.nth(1).type('Martín Soler', { delay: 55 })
    await textInputs.nth(2).click()
    await textInputs.nth(2).type('2026', { delay: 55 })
    await textInputs.nth(3).click()
    await textInputs.nth(3).type('Óleo sobre tela', { delay: 45 })
    // Cargar imagen https distinta (Henri Rousseau - El sueño) -> aparece el cuadro al instante!
    const urlInput = page.locator('input[type="url"]').first()
    await urlInput.click()
    await urlInput.fill(`${APP}/obras/rousseau-sueno.jpg`)
    await page.waitForTimeout(950)
    // Ajustar los 3 números en vivo -> se recalcula "80 días" y la cartela
    const numInputs = page.locator('input[type="number"]')
    await numInputs.nth(0).click({ clickCount: 3 })
    await numInputs.nth(0).type('240', { delay: 75 })
    await numInputs.nth(1).click({ clickCount: 3 })
    await numInputs.nth(1).type('3', { delay: 75 })
    await numInputs.nth(2).click({ clickCount: 3 })
    await numInputs.nth(2).type('30', { delay: 75 })
    await page.waitForTimeout(450)
    // Mover cursor real sobre "Publicar la obra"
    const btn = page.locator('button[type="submit"]').first()
    const box = await btn.boundingBox()
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 })
    }
    await page.waitForTimeout(700)
  })
}

// 8. /#/cartela/0 en móvil: TEST REAL en Stellar Testnet (Friendbot invitado + propina on-chain confirmada!)
if (want('propina_mobile')) {
  await recordSharpClip(
    'propina_mobile',
    async (page, startRec) => {
      await page.goto(APP + '/#/cartela/0', { waitUntil: 'networkidle' })
      await page.waitForTimeout(1400)
      await startRec()
      await page.waitForTimeout(500)
      // Scroll suave hasta la zona de propina
      await smoothScroll(page, 0, 420, 1200)
      await page.waitForTimeout(450)
      // Tocar 5 XLM
      const chip5 = page.locator('button.chip', { hasText: '5' }).first()
      await chip5.click()
      await page.waitForTimeout(500)
      // Tocar el botón real "Dejarle 5 XLM a Édouard" -> crea cuenta invitada con Friendbot y ejecuta tip() en Soroban Testnet!
      const giveBtn = page.locator('button.btn', { hasText: /Dejarle/i }).first()
      await giveBtn.click()
      // Esperar confirmación real en Testnet (toast verde con hash de Stellar Expert)
      try {
        await page.waitForSelector('.toast', { timeout: 22000 })
      } catch {}
      await page.waitForTimeout(2600)
    },
    { width: 430, height: 932, dpr: 2 },
  )
}

await browser.close()
console.log('Clips nítidos 1080p listos ->', OUT)
