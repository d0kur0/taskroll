let enabled = true
let context: AudioContext | undefined
let master: GainNode | undefined
let musicBus: GainNode | undefined
let lastTick = -Infinity

// Five fast 2/4 bars with an alternating bass and a chiptune lead.
const sixteenth = 60 / 112 / 4
const melody = [
  [76, 79, 81, null, 84, 83, 79, 76],
  [77, 81, 84, 81, 77, null, 76, 72],
  [76, 79, 84, 88, 86, 84, 79, null],
  [74, 79, 83, null, 86, 83, 79, 74],
  [76, 79, 81, null, 84, 83, 81, null],
]
const roots = [45, 41, 48, 43, 45]

interface Output {
  audio: AudioContext
  bus: GainNode
}

function output(): Output | undefined {
  if (!enabled || typeof AudioContext === 'undefined') return

  try {
    if (!context) {
      context = new AudioContext()
      master = context.createGain()
      master.gain.value = 0.6
      master.connect(context.destination)
    }

    if (context.state !== 'running' && context.state !== 'closed') {
      void context.resume().catch(() => undefined)
    }

    if (context.state !== 'closed' && master) return { audio: context, bus: master }
  } catch {
    // Audio can be restricted by the browser or device.
  }
}

function tone(
  audio: AudioContext,
  bus: AudioNode,
  type: OscillatorType,
  note: number,
  at: number,
  duration: number,
  volume: number,
): void {
  const oscillator = audio.createOscillator()
  oscillator.type = type
  oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12)

  const envelope = audio.createGain()
  const attack = Math.min(0.008, duration / 3)
  envelope.gain.setValueAtTime(0.0001, at)
  envelope.gain.exponentialRampToValueAtTime(volume, at + attack)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration)

  oscillator.connect(envelope).connect(bus)
  oscillator.onended = () => {
    oscillator.disconnect()
    envelope.disconnect()
  }
  oscillator.start(at)
  oscillator.stop(at + duration)
}

function stopMusic(): void {
  musicBus?.disconnect()
  musicBus = undefined
}

export function setSound(value: boolean): void {
  if (value === enabled) return
  enabled = value
  if (value || !context || !master) return

  stopMusic()
  // Give future sounds a fresh bus so unmuting cannot revive queued notes.
  master.disconnect()
  master = context.createGain()
  master.gain.value = 0.6
  master.connect(context.destination)
  lastTick = -Infinity
}

export function startMusic(durationMs: number, brakingEndMs: number): void {
  stopMusic()
  const target = output()
  if (!target || !Number.isFinite(durationMs) || durationMs <= 0) return

  const { audio, bus } = target
  musicBus = audio.createGain()
  musicBus.connect(bus)
  const start = audio.currentTime + 0.025
  const limit = durationMs / 1000
  const steps = Math.min(melody.length * 8, Math.ceil(limit / sixteenth))

  // Let the tune give way to two quiet heartbeats while the pointer hangs near the edge.
  if (durationMs > brakingEndMs) {
    for (const delay of [0, (durationMs - brakingEndMs) * .5]) {
      const at = start + (brakingEndMs + delay) / 1000
      tone(audio, musicBus, 'triangle', 52, at, .22, .15)
      tone(audio, musicBus, 'triangle', 47, at + .145, .24, .12)
    }
  }

  for (let step = 0; step < steps; step++) {
    const bar = Math.floor(step / 8)
    const beat = step % 8
    const at = start + step * sixteenth
    const remaining = limit - step * sixteenth
    const note = melody[bar]?.[beat]

    if (typeof note === 'number') {
      tone(audio, musicBus, 'square', note, at, Math.min(0.12, remaining), beat % 2 === 0 ? 0.047 : 0.03)
    }
    if (beat % 2 === 0) {
      const root = roots[bar] ?? 45
      tone(audio, musicBus, 'triangle', root + (beat % 4 === 2 ? 7 : 0), at, Math.min(0.28, remaining), 0.11)
    }
  }
}

export function tick(): void {
  if (!enabled || !context || !master || context.state !== 'running') return
  const now = context.currentTime
  if (now - lastTick < 0.048) return
  lastTick = now
  tone(context, master, 'triangle', 96, now, 0.037, 0.105)
  tone(context, master, 'square', 64, now, 0.014, 0.022)
}

export function win(): void {
  stopMusic()
  const target = output()
  if (!target) return
  const { audio, bus } = target
  const start = audio.currentTime + 0.012

  for (const [index, note] of [72, 76, 79, 81, 84].entries()) {
    tone(audio, bus, 'square', note, start + index * 0.094, index === 4 ? 0.46 : 0.12, 0.058)
  }
  tone(audio, bus, 'triangle', 48, start, 0.26, 0.13)
  tone(audio, bus, 'triangle', 60, start + 0.376, 0.48, 0.12)
  tone(audio, bus, 'triangle', 79, start + 0.376, 0.4, 0.07)
}

export function blip(): void {
  const target = output()
  if (!target) return
  const { audio, bus } = target
  tone(audio, bus, 'triangle', 76, audio.currentTime, 0.055, 0.10)
  tone(audio, bus, 'triangle', 83, audio.currentTime + 0.03, 0.075, 0.085)
}
