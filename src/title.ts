import { sprites } from './art.ts'

// Original 7 x 9 block lettering for the marquee.
const letters: Record<string, string> = {
  К: 'M0 0h2v3h1V2h1V1h1V0h2v2H6v1H5v1H4v1h1v1h1v1h1v2H5V8H4V7H3V6H2v3H0Z',
  О: 'M1 0h5v1h1v7H6v1H1V8H0V1h1ZM2 2v5h3V2Z',
  Л: 'M2 0h5v9H5V2H3v6H2v1H0V7h1V1h1Z',
  Е: 'M0 0h7v2H2v1.5h4v2H2V7h5v2H0Z',
  С: 'M1 0h5v1h1v2H5V2H2v5h3V6h2v2H6v1H1V8H0V1h1Z',
  Т: 'M0 0h7v2H4.6v7H2.4V2H0Z',
  А: 'M0 9V2h1V1h1V0h3v1h1v1h1v7H5V6.4H2V9ZM2 4.5h3V2H2Z',
  В: 'M0 0h6v1h1v3H6v1h1v3H6v1H0ZM2 2v1.5h3V2ZM2 5.5V7h3V5.5Z'
}

function word(text: string, offset: number, gradient: string, shadow: string): string {
  const paths = [...text].map((letter,i) =>
    `<path fill-rule="evenodd" transform="translate(${i * 8.3})" d="${letters[letter]}"/>`).join('')
  return `<g transform="translate(${offset} 1)">
    <g transform="translate(0 1.15)" stroke="#100832" stroke-width="1.45" fill="#100832">${paths}</g>
    <g transform="translate(0 .75)" stroke="${shadow}" stroke-width=".58" fill="${shadow}">${paths}</g>
    <g fill="url(#${gradient})">${paths}</g>
  </g>`
}

export function title(): string {
  return `${sprites.bolt}<svg viewBox="0 0 105 13" aria-hidden="true">
    <defs>
      <linearGradient id="ice" x2="0" y2="1">
        <stop stop-color="#fff"/><stop offset=".54" stop-color="#fffaff"/>
        <stop offset=".55" stop-color="#edddff"/><stop offset="1" stop-color="#c5a5ff"/>
      </linearGradient>
      <linearGradient id="sun" x2="0" y2="1">
        <stop stop-color="#fff6a6"/><stop offset=".16" stop-color="#ffe665"/>
        <stop offset=".54" stop-color="#ffdc35"/><stop offset=".55" stop-color="#ffbf21"/>
        <stop offset="1" stop-color="#ff962b"/>
      </linearGradient>
    </defs>
    ${word('КОЛЕСО', 1, 'ice', '#8550d7')}${word('ТАСКОВ', 55.5, 'sun', '#d55225')}
  </svg>${sprites.bolt}`
}
