let context: AudioContext
let engine: OscillatorNode
let volume: GainNode
let muted = false

export function startAudio() {
  if (!window.AudioContext) return
  if (!context) {
    context = new AudioContext()
    engine = context.createOscillator()
    engine.type = 'triangle'
    volume = context.createGain()
    volume.gain.value = 0
    engine.connect(volume).connect(context.destination)
    engine.start()
  }
  void context.resume()
}

export function power(on: boolean) {
  if (!context) return
  volume.gain.setTargetAtTime(on && !muted ? 0.08 : 0, context.currentTime, 0.04)
  engine.frequency.setTargetAtTime(on ? 92 : 48, context.currentTime, 0.12)
}

export function toggleMute() {
  muted = !muted
  if (muted) power(false)
  return muted
}

export function signal(event: 'dock' | 'latch' | 'fuel' | 'hit') {
  if (!context || muted) return
  const audio = context
  const docked = event === 'dock'
  const notes = event === 'fuel' ? [294] : event === 'hit' ? [190, 90] : docked ? [523, 784] : [1370, 430]
  notes.forEach((hz, i) => {
    const tone = audio.createOscillator()
    const gain = audio.createGain()
    const t = audio.currentTime + i * (docked ? 0.16 : 0.035)
    tone.frequency.value = hz
    tone.type = docked ? 'sine' : 'triangle'
    gain.gain.setValueAtTime(0.12, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (docked ? 0.45 : 0.12))
    tone.connect(gain).connect(audio.destination)
    tone.start(t)
    tone.stop(t + 0.5)
  })
}
