import '@fontsource-variable/manrope'
import '@fontsource/russo-one/400.css'
import '@fontsource/press-start-2p/400.css'
import './style.css'
import { avatar, decorate, icon, sprites } from './art.ts'
import { activePlayers, addPlayers, angleAt, demo, draw, editPlayers, limit, planSpin, sector } from './game.ts'
import type { Player, Round } from './game.ts'
import { blip, setSound, startMusic, tick, win } from './sound.ts'
import { title } from './title.ts'
import { Wheel } from './wheel.ts'

const el = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T
const nameInput = el<HTMLInputElement>('name')
const task = el<HTMLInputElement>('task')
const roster = el('players')
const spin = el<HTMLButtonElement>('spin')
const result = el<HTMLDialogElement>('result')
const history = el<HTMLDialogElement>('logs')
const confirmDialog = el<HTMLDialogElement>('confirm')
const editor = el<HTMLDialogElement>('editor')
const names = el<HTMLTextAreaElement>('names')
const sound = el('sound')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const key = 'taskroll-v1'
interface State {
  players: Player[]
  task: string
  rounds: Round[]
  sound: boolean
}

function load(): State {
  try {
    const saved: State = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (Array.isArray(saved?.players) && saved.players.length <= limit &&
        Array.isArray(saved.rounds) && typeof saved.task === 'string' &&
        [...saved.players, ...saved.rounds].every(p => typeof p.name === 'string' &&
          Number.isInteger(p.id) && p.id >= 0 && p.id < limit)) return saved
  } catch { /* Storage is optional in private windows. */ }
  return { players: [...demo], task: '', rounds: [], sound: true }
}

const state = load()
let wheel: Wheel
let eligible: Player[]
let angle = 0
let spinning = false
let timeout = 0

function toast(message: string): void {
  clearTimeout(timeout)
  el('toast').textContent = message
  el('toast').hidden = false
  timeout = window.setTimeout(() => { el('toast').hidden = true }, 3200)
}

function save(): void {
  try { localStorage.setItem(key, JSON.stringify(state)) }
  catch { toast('Браузер не даёт сохранить изменения. Они останутся до перезагрузки.') }
}

function renderSound(): void {
  setSound(state.sound)
  sound.innerHTML = icon(state.sound ? 'on' : 'off')
  sound.setAttribute('aria-pressed', String(state.sound))
  sound.title = state.sound ? 'Выключить звук' : 'Включить звук'
}

sound.onclick = () => {
  state.sound = !state.sound
  renderSound()
  blip()
  save()
}

function ask(question: string, action: () => void): void {
  el('question').textContent = question
  el('yes').onclick = () => {
    confirmDialog.close()
    action()
    save()
  }
  confirmDialog.showModal()
}

function updateWheel(): void {
  eligible = activePlayers(state.players)
  const total = state.players.length
  const size = eligible.length
  el('count').textContent = size === total ? String(size) : `${size}/${total}`
  el('count').title = `На колесе ${size} из ${total}`
  el('empty').hidden = total > 0
  el<HTMLButtonElement>('clear').disabled = total === 0
  spin.disabled = size === 0
  spin.querySelector('span')!.textContent = size ? 'Крутить!' : total ? 'Все скрыты' : 'Нет игроков'
  angle = 0
  wheel = new Wheel(el('wheel'), eligible)
}

function renderRoster(): void {
  updateWheel()
  roster.replaceChildren()
  for (const player of state.players) {
    const item = document.createElement('li')
    item.innerHTML = avatar(player.id)
    const label = document.createElement('span')
    label.textContent = player.name
    label.title = player.name
    const toggle = document.createElement('button')
    toggle.className = 'plain participation'
    function renderToggle(): void {
      item.classList.toggle('excluded', !!player.excluded)
      toggle.innerHTML = icon(player.excluded ? 'eyeOff' : 'eye')
      toggle.title = player.excluded ? 'Вернуть на колесо' : 'Скрыть с колеса'
      toggle.setAttribute('aria-label', toggle.title + ' — ' + player.name)
    }
    renderToggle()
    toggle.onclick = () => {
      if (spinning) return
      player.excluded = !player.excluded
      renderToggle()
      updateWheel()
      save()
    }
    const remove = document.createElement('button')
    remove.className = 'plain'
    remove.innerHTML = icon('remove')
    remove.title = 'Удалить из списка'
    remove.setAttribute('aria-label', remove.title + ' — ' + player.name)
    remove.onclick = () => {
      if (spinning) return
      state.players = state.players.filter(p => p !== player)
      renderRoster()
      save()
    }
    item.append(label, toggle, remove)
    roster.append(item)
  }
}

function add(input: string): void {
  if (spinning) return
  const { added, skipped } = addPlayers(state.players, input)
  if (added.length) {
    state.players.push(...added)
    nameInput.value = ''
    renderRoster()
    roster.scrollTop = roster.scrollHeight
    blip()
    save()
  }
  if (skipped || !added.length) {
    if (state.players.length >= limit) toast(`В списке уже ${limit} участника`)
    else if (skipped) toast('Повторы и имена длиннее 60 символов пропущены')
    else toast('Введи имя или ник')
  }
}

el('add').onsubmit = event => {
  event.preventDefault()
  add(nameInput.value)
  nameInput.focus()
}
nameInput.onpaste = event => {
  const text = event.clipboardData?.getData('text')?.trim()
  if (text && /[\n\r,;\t]/.test(text)) {
    event.preventDefault()
    add(text)
  }
}

el('clear').onclick = () => ask('Очистить список участников?', () => {
  state.players = []
  renderRoster()
  nameInput.focus()
})

el('edit').onclick = () => {
  names.value = state.players.map(player => player.name).join('\n')
  el('problem').hidden = true
  editor.showModal()
  names.select()
}

el('replace').onsubmit = event => {
  event.preventDefault()
  const { added, invalid } = editPlayers(state.players, names.value)
  if (invalid || added.length === 0) {
    el('problem').textContent = invalid ? 'До 32 участников и 60 символов в каждом имени.' : 'Введи хотя бы одно имя.'
    el('problem').hidden = false
    names.focus()
    return
  }
  state.players = added
  nameInput.value = ''
  editor.close()
  renderRoster()
  save()
  blip()
}

task.value = state.task
task.oninput = () => {
  state.task = task.value
  save()
}

const date = new Intl.DateTimeFormat('ru', {day:'2-digit', month:'short',hour:'2-digit', minute:'2-digit'})
function renderHistory(): void {
  el('rounds').replaceChildren()
  el('no-rounds').hidden = state.rounds.length > 0
  el('clear-logs').hidden = state.rounds.length === 0
  for (const round of state.rounds) {
    const item = document.createElement('li')
    item.innerHTML = avatar(round.id)
    const summary = document.createElement('div')
    const name = document.createElement('strong')
    name.textContent = round.name
    const label = document.createElement('p')
    label.textContent = round.task || 'Без названия'
    const time = document.createElement('time')
    time.textContent = date.format(round.time)
    summary.append(name, label)
    item.append(summary, time)
    el('rounds').append(item)
  }
}

el('history').onclick = () => {
  renderHistory()
  history.showModal()
}
el('clear-logs').onclick = () => ask('Удалить все результаты?', () => {
  state.rounds = []
  renderHistory()
})
for (const modal of document.querySelectorAll('dialog')) {
  for (const button of modal.querySelectorAll<HTMLElement>('.close')) {
    button.onclick = () => modal.close()
  }
  modal.onclick = event => {
    if (event.target !== modal) return
    const { left, right, top, bottom } = modal.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) modal.close()
  }
}

const jokes = [
  'На пять минут. Ну, по оценке менеджера.',
  'Сектор «Срочно» на барабане!',
  'Прод сам себя не починит.',
  'Всё просто, там одну строчку поменять.',
  'Требования подвезут после релиза.',
  'Дедлайн вчера. Удачи!',
  'Бонусный уровень — без документации.'
]

function announce(round: Round): void {
  state.rounds = [round, ...state.rounds].slice(0, 100)
  save()
  win()
  el('winner').textContent = round.name
  el('character').innerHTML = avatar(round.id)
  el('prize').textContent = round.task
  el('prize').hidden = !round.task
  el('joke').textContent = jokes[draw(jokes.length)]
  el('copy').innerHTML = icon('copy') + 'Скопировать результат'
  el('copy').onclick = async () => {
    const text = `🎰 ${round.task || 'Задача'} → ${round.name}`
    try {
      await navigator.clipboard.writeText(text)
      el('copy').textContent = 'Скопировано!'
    } catch {
      el('copy').textContent = text
      const range = document.createRange()
      range.selectNodeContents(el('copy'))
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
    }
  }
  result.showModal()
  if (reduced.matches) return
  const confetti = el('party')
  confetti.replaceChildren()
  for (let i=0; i<70; i++) {
    const bit = document.createElement('i')
    bit.style.background = ['#ffcc2e','#70fff2','#f85ca0','#a487ff'][i%4]
    bit.style.left = Math.random() * 100 + '%'
    confetti.append(bit)
    bit.animate([{ transform: 'translateY(-20px)' },
      { transform: `translate(${Math.random()*180-90}px,105vh) rotate(${Math.random()*720}deg)` }],
      { duration: 1300 + Math.random()*1600, delay: Math.random()*750, easing: 'ease-in' })
  }
}

function lock(value: boolean): void {
  spinning = value
  spin.disabled = value
  spin.querySelector('span')!.textContent = value ? 'Крутим...' : 'Крутить!'
  document.querySelector('aside')!.inert = value
  el<HTMLButtonElement>('history').disabled = value
  el('wheel').classList.toggle('rolling', value)
}

function roll(): void {
  if (spinning || !eligible.length || document.querySelector('dialog[open]')) return
  const count = eligible.length
  const index = draw(count)
  const motion = planSpin(angle, count, index)
  const won = eligible[index]
  const instant = reduced.matches
  const duration = instant ? 350 : motion.durationMs
  const start = performance.now()
  let previous = sector(angle, count)
  lock(true)
  wheel.highlight(null)
  startMusic(duration, motion.brakingEndMs)
  function frame(now: number): void {
    const elapsed = now - start
    const degrees = instant ? motion.end : angleAt(motion, elapsed)
    const current = sector(degrees, count)
    if (current !== previous) {
      previous = current
      tick()
      if (!instant && elapsed < duration) wheel.flick()
    }
    wheel.rotate(degrees)
    if (elapsed < duration) requestAnimationFrame(frame)
    else {
      angle = motion.end % 360
      wheel.highlight(index)
      window.setTimeout(() => {
        lock(false)
        announce({ ...won, task: task.value.trim(), time: Date.now() })
      }, instant ? 0 : 750)
    }
  }
  requestAnimationFrame(frame)
}

spin.onclick = roll
el('again').onclick = () => {
  result.close()
  roll()
}
window.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.altKey || event.metaKey || event.ctrlKey ||
      document.querySelector('dialog[open]') ||
      (event.target instanceof Element && event.target.closest('input,textarea,button'))) return
  event.preventDefault()
  if (!event.repeat) roll()
})

interface InstallEvent extends Event { prompt(): Promise<unknown> }
const install = el('install')
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  install.hidden = false
  install.onclick = async () => {
    install.hidden = true
    await (event as InstallEvent).prompt()
  }
})
window.addEventListener('appinstalled', () => { install.hidden = true })
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('./sw.js').catch(() => toast('Офлайн-режим недоступен'))
}

decorate()
el('title').innerHTML = title()
el('logo').innerHTML = sprites.dice
renderSound()
renderRoster()
