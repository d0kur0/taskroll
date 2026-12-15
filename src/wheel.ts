import { avatar, sprites } from './art.ts'
import type { Player } from './game.ts'

const tones = [
  ['#ff659b','#f43674','#aa1358'],
  ['#54edff','#06b7e5','#0069b7'],
  ['#ffb74c','#ff7934','#bc332d'],
  ['#be86ff','#9244f4','#5521b9'],
  ['#61ffc8','#11c795','#04797f'],
  ['#6c8fff','#4260f9','#2933a5']
]

const position = (r: number, degrees: number): [number, number] => {
  const rad = degrees * Math.PI / 180
  return [260 + r * Math.sin(rad), 260 - r * Math.cos(rad)]
}

function slice(start: number, end: number, r: number): string {
  return `M260 260 L${position(r,start)} A${r} ${r} 0 0 1 ${position(r,end)} Z`
}

function disk(players: Player[]): string {
  const count = players.length
  const gradients = tones.map(([light,mid,dark], i) =>
    `<radialGradient id="tone${i}" gradientUnits="userSpaceOnUse" cx="260" cy="260" r="220">
      <stop stop-color="${dark}"/><stop offset="0.35" stop-color="${mid}"/>
      <stop offset="0.85" stop-color="${mid}"/><stop offset="1" stop-color="${light}"/>
    </radialGradient>`).join('')
  const slices = players.map(({id}, i) => {
    const start = (i - 0.5) * 360 / count
    const end = (i + 0.5) * 360 / count
    const color = id % tones.length
    if (count === 1) return `<circle cx="260" cy="260" r="220" fill="url(#tone${color})"/>`
    return `<path class="wedge" d="${slice(start, end, 220)}" fill="url(#tone${color})" stroke="#27184d" stroke-width="3"/>
      <path d="M${position(46,start + 0.8)} L${position(216,start + 0.8)}" stroke="white" opacity=".23" stroke-width="2"/>`
  }).join('')
  return `<svg viewBox="0 0 520 520">
    <defs>
      ${gradients}
      <pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.25" fill="#260442"/>
        <circle cx="6" cy="6" r="1.25" fill="#260442"/>
      </pattern>
    </defs>
    <circle cx="260" cy="260" r="219" fill="#27165c"/>
    ${slices}
    <circle cx="260" cy="260" r="217" fill="url(#dots)" opacity=".1"/>
    <circle cx="260" cy="260" r="212" fill="none" stroke="#22023a" stroke-width="11" opacity=".18"/>
    <circle cx="260" cy="260" r="204" fill="none" stroke="white" stroke-width="2" opacity=".21"/>
    <path class="outline" fill="none" stroke="#fff698" stroke-width="5"/>
  </svg>`
}

const gold = `<linearGradient id="gold" x2="0" y2="1">
  <stop stop-color="#fff5a9"/><stop offset=".18" stop-color="#ffce39"/>
  <stop offset=".48" stop-color="#ff9e22"/><stop offset=".52" stop-color="#ffdb4a"/>
  <stop offset=".88" stop-color="#ffb31f"/><stop offset="1" stop-color="#ff7b12"/>
</linearGradient>`

const frame = `<svg class="rim" viewBox="0 0 520 520">
  <defs>${gold}
    <radialGradient id="bulb">
      <stop offset=".35" stop-color="#fffbd0"/><stop offset=".54" stop-color="#ffbc24"/>
      <stop offset="1" stop-color="#ff7b00" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="track" x2="0" y2="1">
      <stop stop-color="#812167"/><stop offset=".45" stop-color="#40144a"/>
      <stop offset="1" stop-color="#67174b"/>
    </linearGradient>
  </defs>
  <circle cx="260" cy="267" r="250" fill="#210c3f" stroke="#130729" stroke-width="5"/>
  <circle cx="260" cy="264" r="248" fill="#bd4318" stroke="#58203f" stroke-width="4"/>
  <circle cx="260" cy="260" r="248" fill="url(#gold)" stroke="#ffda50" stroke-width="2"/>
  <circle cx="260" cy="260" r="240" fill="url(#track)" stroke="#932f1a" stroke-width="3"/>
  <circle cx="260" cy="260" r="222" fill="url(#gold)" stroke="#321241" stroke-width="2"/>
  <circle cx="260" cy="260" r="215" fill="#291442" stroke="#321241" stroke-width="3"/>
  ${Array.from({length: 40}, (_,i) => {
    const [x,y] = position(231, i*9)
    return `<g transform="translate(${x} ${y})" class="lamp">
        <circle r="12" fill="url(#bulb)"/><circle r="5.6" fill="#fff68a"/>
        <circle cy="-1" r="4.3" fill="#ffffec"/>
      </g>`
  }).join('')}
</svg>`

const hub = `<svg viewBox="0 0 520 520" class="hub">
  <circle cx="260" cy="264" r="50" fill="#2a0a49" opacity=".5"/>
  <circle cx="260" cy="260" r="47" fill="url(#gold)" stroke="#301439" stroke-width="4"/>
  <circle cx="260" cy="260" r="37" fill="#371563" stroke="#b65527" stroke-width="2"/>
  <circle cx="260" cy="260" r="34" fill="#461c76" stroke="#241044" stroke-width="4"/>
  <g transform="translate(234,234) scale(.1)">${sprites.star}</g>
</svg>`

const pointer = `<svg class="arrow" viewBox="0 0 68 80">
  <path d="M7 8Q34 -2 61 8L64 22 38 73Q34 80 30 73L4 22Z" fill="#260b3e" stroke="#260b3e" stroke-width="5"/>
  <path d="M7 9Q34 0 61 9L62 20 34 71 6 20Z" fill="url(#gold)" stroke="#ffea8d" stroke-width="2"/>
  <path d="M15 15Q34 9 53 15L34 54Z" fill="#c11e51" stroke="#a0361b" stroke-width="2"/>
  <path d="M15 15Q34 9 53 15L34 31Z" fill="#ff6280"/>
  <path d="M34 31 53 15 34 54Z" fill="#ff3450"/>
</svg>`

export class Wheel {
  private rotor: HTMLElement
  private arrow: SVGElement
  private labels: HTMLElement[]
  private dense: boolean

  constructor(element: HTMLElement, players: Player[]) {
    const length = players.length
    this.dense = length > 9
    element.innerHTML = `${frame}<div class="rotor">${disk(players)}</div>${hub}${pointer}`
    this.rotor = element.querySelector('.rotor')!
    this.arrow = element.querySelector('.arrow')!
    const radius = length <= 4 ? 122 : length >= 7 && !this.dense ? 150 : 139
    this.labels = players.map((player,i) => {
      const label = document.createElement('div')
      label.className = 'face'
      const [x,y] = position(radius, i * 360 / length)
      label.style.left = x / 5.2 + '%'
      label.style.top = y / 5.2 + '%'
      const caption = document.createElement('span')
      const [first, second] = player.name.split(' ')
      const shortName = second ? first + ' ' + Array.from(second)[0] + '.' : first
      caption.textContent = shortName
      if (this.dense) {
        label.classList.add('radial')
        label.style.transform = `translate(-50%, -50%) rotate(${i * 360 / length - 90}deg)`
        label.style.fontSize = Math.min(20, 510 / length) / 5.2 + 'cqw'
        caption.dir = 'auto'
      } else {
        label.innerHTML = avatar(player.id)
        const width = length > 6 ? 18 : length > 4 ? 22 : 25
        label.style.width = width + '%'
        const fit = width * 1.52 / shortName.length
        label.style.fontSize = Math.max(3.2, Math.min(length > 6 ? 4 : 4.9, fit)) + 'cqw'
      }
      label.append(caption)
      this.rotor.append(label)
      return label
    })
  }

  flick(): void {
    for (const animation of this.arrow.getAnimations()) animation.cancel()
    this.arrow.animate([
      { transform: 'rotate(-10deg)' },
      { transform: 'rotate(3deg)', offset: .62 },
      { transform: 'rotate(0)' }
    ], { duration: 125, easing: 'ease-out' })
  }

  highlight(index: number | null): void {
    const outline = this.rotor.querySelector('.outline')!
    outline.removeAttribute('d')
    this.rotor.querySelectorAll('.wedge').forEach((wedge, i) => {
      wedge.classList.toggle('winner', i === index)
      if (i === index) outline.setAttribute('d', wedge.getAttribute('d')!)
    })
    this.labels.forEach((label, i) => label.classList.toggle('winner', i === index))
  }

  rotate(angle: number): void {
    this.rotor.style.transform = `rotate(${angle}deg)`
    if (!this.dense) {
      for (const label of this.labels) {
        label.style.transform = `translate(-50%,-50%) rotate(${-angle}deg)`
      }
    }
  }
}
