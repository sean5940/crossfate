/** 기기에 든 한국어 목소리로 이름을 읽는다. 녹음 파일을 두지 않는다. 브라우저에서만 쓴다. */
function koreanVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return window.speechSynthesis.getVoices().find(({ lang }) => /^ko\b/i.test(lang.replace("_", "-"))) ?? null;
}

export function canSpeakKorean(): boolean {
  return koreanVoice() !== null;
}

/** 크롬은 목소리 목록을 늦게 준다. */
export function onVoices(callback: () => void): () => void {
  if (!("speechSynthesis" in window)) return () => {};
  window.speechSynthesis.addEventListener?.("voiceschanged", callback);
  return () => window.speechSynthesis.removeEventListener?.("voiceschanged", callback);
}

export function speakKorean(text: string): void {
  const voice = koreanVoice();
  if (voice === null) return;
  const line = new SpeechSynthesisUtterance(text);
  line.voice = voice;
  line.lang = "ko-KR";
  line.rate = 0.8;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(line);
}
