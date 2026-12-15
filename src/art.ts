// Pixel sprites share one grid unit, so they stay sharp at icon and full wheel sizes.
const ink = '#160e37'
const base: Record<string, string> = {
  '#': ink, w: '#fffdf1', k: '#29204c', b: '#8681b9', r: '#ff5376', y: '#ffde47',
  p: '#ff93c2', o: '#fa8c3f', l: '#ffedb9', t: '#78f4f3', v: '#9257ff'
}

function pixels(rows: string, colors: Record<string, string> = {}): string {
  const pattern = rows.trim().split(/\s+/)
  const width = Math.max(...pattern.map(row => row.length))
  const paths: Record<string, string> = {}
  pattern.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = colors[row[x]] ?? base[row[x]]
      if (color) paths[color] = (paths[color] ?? '') + `M${x} ${y}h1v1h-1Z`
    }
  })
  return `<svg aria-hidden="true" viewBox="0 0 ${width} ${pattern.length}" shape-rendering="crispEdges">${Object.entries(paths).map(([fill,d]) => `<path fill="${fill}" d="${d}"/>`).join('')}</svg>`
}

const friends = [
  // pink ghost
  `.....######.....
    ...##hhhhhh##...
    ..#hhwwhhhaaa#..
    .#hwwaaaaaaaad#.
    .#hwaaaaaaaaad#.
    #hhaawwaaaawwad#
    #haawwwwaawwwwa#
    #haaww##aaww##a#
    #aaaww##aaww##a#
    #apaaawwaaawwaa#
    #appaaaaaaaappd#
    #aaaaaaaaaaaadd#
    #aaaddaaaddaaad#
    #aad##dad##dadd#
    #ad#..#d#..#dd#.
    .##....#....##..`,
  // cyan robot
  `.......##.......
    ......#yy#......
    .......##.......
    ....###bb###....
    ..##hhhhhhhh##..
    .#hwwaaaaaaaad#.
    .#ha########ad#.
    ##a#kkkkkkkk#d##
    #d#kwwtkkwwtk#d#
    #a#kwwtkkwwtk#a#
    #d#kkkkkkkkkk#d#
    .#ad########da#.
    .#ahaa####aaad#.
    ..#daaaaaaaad#..
    ...##########...
    ................`,
  // ginger cat
  `.##..........##.
    .#h#........#h#.
    .#ah########ha#.
    .#rhaahhhahhar#.
    .#phadadadadah#.
    #aaahaaaaaaaahd#
    #ahaaaaaaaaaaad#
    #aaa##aaaa##aad#
    #aaa##aaaa##aad#
    #appaal##laappd#
    #daalll##lllaad#
    .#alll#ll#llla#.
    .#dalllllllla#..
    ..##dlllllld#...
    ....########....
    ................`,
  // purple devil
  `.##..........##.
    .#h#........#h#.
    .#ha########ah#.
    .#dhaahhhhhaad#.
    .#ahwwhaaaaaad#.
    #ahaaaaaaaaaaad#
    #ah##aaaaaa##ad#
    #aaaw##aa##waad#
    #aaaw##aa##waad#
    #aaaaaaaaaaaaad#
    #da##aaaaaa##ad#
    .#aaw######wad#.
    .#daawaaaawadd#.
    ..##daaaaaad##..
    ....########....
    ................`,
  // green space invader
  `................
    ...##......##...
    ...#h#....#h#...
    ....#a####a#....
    ...#hhhhhhha#...
    ..#hwwaaaaaad#..
    .#haaaahhaaaad#.
    .#ha##aaaa##ad#.
    ##aa##aaaa##ad##
    #haa##aaaa##aad#
    #aaaaaa##aaaaad#
    #a#daaaaaaaad#d#
    #d#.##dddd##.#d#
    .#..#a####a#..#.
    ...#aa#..#aa#...
    ...###....###...`,
  // yellow chick
  `.......##.......
    .....##ha##.....
    .....#hahh#.....
    ...##hhhhhh##...
    ..#hwwhaaaaaa#..
    .#hwwaaaaaaaad#.
    .#haaaaaaaaaad#.
    #haa##aaaa##aad#
    #haa##aaaa##aad#
    #haaaa####aaaad#
    #aapp#oooo#ppad#
    #daaaa#rr#aaaad#
    .#daaah##haaad#.
    ..##daaaaaad##..
    ....########....
    ................`
]

export const palettes = [
  ['#ff98ba','#ff487f','#bb225a'],
  ['#90fcff','#26d4ef','#1780c1'],
  ['#ffe48e','#ff9e38','#d55724'],
  ['#e6abff','#b366ff','#6831cc'],
  ['#b2ff90','#53ec8a','#199585'],
  ['#fff8ad','#ffdc41','#fb912e']
]

export function avatar(id: number): string {
  const [h,a,d] = palettes[id % palettes.length]
  return pixels(friends[(id + Math.floor(id / 6)) % friends.length], { h, a, d })
}

export const sprites = {
  people: pixels(`
    ...aaa.....ddd..
    ..ahhaa...dhhdd.
    ..ahaaa...dhddd.
    ..aaaaa...ddddd.
    ...aaa.....ddd..
    ................
    ..aaaaa...ddddd.
    .ahhaaaa...dhddd
    ahhaaaaaa..dhddd
    aaaaaaaaa..ddddd
    ddddddddd..vvvvv`, {a:'#c0a1ff',h:'#f1e7ff',d:'#9964ff'}),
  ticket: pixels(`
    .yyyyyyyyyyyyyy.
    ylwwlllllllllyyo
    ylyyyyyyyyyyyyyo
    ylyyyooyyyoyyyyo
    .oyyooooyyoyyyo.
    ..oyyoyyyyoyyo..
    .oyyoyyyyyoyyyo.
    ylyyyyyyyyoyyyyo
    yyyyyyyyyyyyyyyo
    .oooooooooooooo.`),
  bolt: pixels(`
    .......yyy
    ......yyyy
    .....yyyy.
    ....yyyy..
    ...yyyyy..
    ..yyyyy...
    .yyyyyyyyy
    yyyyyyyyy.
    ....yyyy..
    ....yyy...
    ...yyy....
    ..yyy.....
    ..yy......
    .yy.......
    .y........`),
  star: pixels(`
    .......##.......
    ......#hh#......
    ......#wy#......
    .....#hwyy#.....
    .####hwyyyh####.
    #hwwwwyyyyyyyyy#
    #oyyyyyyyyyyyyo#
    .#oyyyyyyyyyyo#.
    ..#oyyyyyyyyo#..
    ...#yyyyyyyy#...
    ...#yyyyyyyo#...
    ..#yyyyooyyyo#..
    ..#yyoo##oyyo#..
    ..#oo##..##oo#..
    ..###......###..`, {h:'#fff596'}),
  dice: pixels(`
    ........pp........
    ......ppwwpp......
    ....ppwwwwwwpp....
    ..ppwwwrrrwwwwpp..
    ppwwwwwrrrwwwwwwpp
    phppwwwwwwwwwwpppa
    phhhppwwwwwwppapaa
    phwwhhppwwppaaaaww
    phwwhhhhppaaaawwaa
    phhhhhhhpaaaawwaaa
    ahhhhwwhpawwaaaawa
    .ahhhwwhpawwaawwa.
    ..aahhhhpaaaaaaa..
    ....aahhpaawwa....
    ......aapawa......
    ........aa........`, {h:'#ff508d',p:'#ffacdf',w:'#fff4ff',a:'#b82786',r:'#da3986'})
}

const icons = {
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  eyeOff: 'M3 3l18 18M9.5 5Q16 3 22 12l-3 3.8M6 6.5 2 12q7 10 15 6M10 10a3 3 0 0 0 4 4',
  edit: 'M15 5l4 4M3 21l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16Z',
  history: 'M3 11a9 9 0 1 1 2.2 7M3 5v6h6M12 7v5l3 2',
  trash: 'M3.5 6h17M9 6V3h6v3M6 6l1 14q0 1 1 1h8q1 0 1-1l1-14M10 10v7m4-7v7',
  on: 'M3 9h4l5-4v14l-5-4H3ZM16 9a4 4 0 0 1 0 6M19 5a9 9 0 0 1 0 14',
  off: 'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m-5 0 5-5',
  remove: 'M6 6l12 12M6 18 18 6',
  plus: 'M4 12h16M12 4v16',
  play: 'M4 2h3v2h3v2h3v2h3v2h3v4h-3v2h-3v2h-3v2h-3v2H4Z',
  replay: 'M4 11a8 8 0 1 1 1 6M4 5v6h6',
  copy: 'M9 9h12v12H9zM15 5V3H3v12h2',
  install: 'M12 2v13M7 10l5 5 5-5M4 16v5h16v-5'
}

export function icon(name: keyof typeof icons): string {
  return `<svg viewBox="0 0 24 24" fill="${name === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${name === 'play' ? 0 : 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
}

export function decorate(): void {
  for (const el of document.querySelectorAll<HTMLElement>('[data-icon]')) {
    el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon as keyof typeof icons))
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-sprite]')) {
    el.insertAdjacentHTML('afterbegin', sprites[el.dataset.sprite as keyof typeof sprites])
  }
}
