/** 종과 소원줄이 주고받는 신호다. 둘은 한 화면에 따로 놓인 부품이라 이 자리로만 이어진다. */
export type BellSignal =
  /** 종이 울렸다. `newYear` 는 새해 0시에 저절로 울린 타종이다. */
  | { kind: "ring"; power: number; newYear: boolean }
  /** 종 쪽의 단추로 소원지를 걸러 간다. `pick` 이면 고르는 칸을 펼친다. */
  | { kind: "go"; pick: boolean }
  /** 오늘 소원지를 걸었는지가 바뀌었다. 걸었으면 보내기를 소원줄 쪽 하나만 남긴다. 날이 바뀌면 다시 거짓이 된다. */
  | { kind: "today"; hung: boolean };

const listeners = new Set<(signal: BellSignal) => void>();

export function sendBellSignal(signal: BellSignal): void {
  for (const listener of listeners) listener(signal);
}

export function onBellSignal(listener: (signal: BellSignal) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
