let context: AudioContext | undefined;
export function playSound(san: string) {
  if (!window.AudioContext) return;
  const ctx = (context ??= new AudioContext());
  if (ctx.state === "suspended") void ctx.resume();
  const notes = /[+#]/.test(san)
    ? [460, 665]
    : san.startsWith("O-O")
      ? [210, 260]
      : san.includes("x")
        ? [130, 85]
        : [205];
  notes.forEach((pitch, i) => {
    const at = ctx.currentTime + i * 0.075;
    const tone = ctx.createOscillator(),
      gain = ctx.createGain();
    tone.type = "triangle";
    tone.frequency.setValueAtTime(pitch, at);
    tone.frequency.exponentialRampToValueAtTime(pitch * 0.5, at + 0.08);
    gain.gain.setValueAtTime(0.26, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.11);
    tone.connect(gain).connect(ctx.destination);
    tone.start(at);
    tone.stop(at + 0.12);
  });
}
