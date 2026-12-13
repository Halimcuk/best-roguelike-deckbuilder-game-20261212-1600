// Tiny WebAudio sound effects, synthesised in code: no audio files, no network.
let ctx = null;
function audioContext() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function playTone(freq, seconds, type = 'sine', gain = 0.08, slideTo = null) {
  const ac = audioContext(); if (!ac) return;
  const osc = ac.createOscillator(); const amp = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + seconds);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
  osc.connect(amp).connect(ac.destination); osc.start(); osc.stop(ac.currentTime + seconds);
}
export const sfx = {
  card: () => playTone(620, 0.09, 'triangle', 0.06, 880),
  hit: () => playTone(180, 0.16, 'sawtooth', 0.09, 70),
  block: () => playTone(340, 0.14, 'square', 0.05, 260),
  gold: () => { playTone(990, 0.1, 'sine', 0.06); setTimeout(() => playTone(1320, 0.14, 'sine', 0.06), 70); },
  hurt: () => playTone(140, 0.22, 'sawtooth', 0.1, 60),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.22, 'triangle', 0.07), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => playTone(f, 0.3, 'triangle', 0.07), i * 150)),
};
