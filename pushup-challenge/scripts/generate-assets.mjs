// Draws the app icons and iOS launch images with a headless browser. Run with `npm run assets`
// after changing the logo; the results are committed, so a normal build does not need this.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const LIME = '#c8ff00'
const SEGMENTS = 7

/** The mark: a progress ring cut into push-ups, with an upward chevron. */
const mark = (size) => {
  const r = 38, c = 2 * Math.PI * r, unit = c / SEGMENTS, gap = 5.5
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100" fill="none">
  <circle cx="50" cy="50" r="${r}" stroke="${LIME}" stroke-width="11" stroke-dasharray="${(unit - gap).toFixed(3)} ${gap}" transform="rotate(${(-90 + (gap / 2 / c) * 360).toFixed(3)} 50 50)"/>
  <path d="M34.5 56.5 50 41l15.500 15.500" stroke="#fff" stroke-width="10.500" stroke-linejoin="miter"/>
</svg>`
}

const out = new URL('../public/', import.meta.url).pathname
rmSync(`${out}splash`, { recursive: true, force: true })
mkdirSync(`${out}icons`, { recursive: true })
mkdirSync(`${out}splash`, { recursive: true })
writeFileSync(`${out}favicon.svg`, mark(100).replace('fill="none">', 'fill="none"><rect width="100" height="100" rx="22" fill="#000"/><g transform="translate(9 9) scale(.82)">').replace('</svg>', '</g></svg>'))

const browser = await chromium.launch()
const page = await browser.newPage()
const shot = async (path, width, height, markSize) => {
  await page.setViewportSize({ width, height })
  await page.setContent(`<body style="margin:0;background:#000;display:grid;place-items:center;height:100vh">${mark(markSize)}`)
  await page.screenshot({ path: out + path })
}
await shot('icons/icon-192.png', 192, 192, 146)
await shot('icons/icon-512.png', 512, 512, 390)
await shot('icons/maskable-512.png', 512, 512, 300)
await shot('icons/apple-touch-icon.png', 180, 180, 132)

// Points and pixel ratio of every iPhone that runs iOS 16.4 or later, and current iPads.
const screens = [
  [375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3], [390, 844, 3], [428, 926, 3],
  [393, 852, 3], [430, 932, 3], [402, 874, 3], [440, 956, 3], [420, 912, 3],
  [744, 1133, 2], [768, 1024, 2], [810, 1080, 2], [820, 1180, 2], [834, 1112, 2], [834, 1194, 2], [834, 1210, 2], [1024, 1366, 2], [1032, 1376, 2],
]
const list = []
for (const [width, height, ratio] of screens) {
  for (const orientation of ['portrait', 'landscape']) {
    const [w, h] = orientation === 'portrait' ? [width, height] : [height, width]
    const file = `${w * ratio}x${h * ratio}.png`
    await shot(`splash/${file}`, w * ratio, h * ratio, 112 * ratio)
    list.push({ file, width, height, ratio, orientation })
  }
}
writeFileSync(`${out}splash/splash.json`, JSON.stringify(list, null, 1) + '\n')
await browser.close()
console.log(`${list.length} launch images, 4 icons`)
