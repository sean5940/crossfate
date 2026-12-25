/** 윷 던지기의 셈이다. 그림과 글이 모두 이 결과 하나를 읽는다. */

/** 배가 위로 올 몫이다. 37356 / 65536 = 57.0% */
export const BELLY_UP = 37356;

/** 가락 넷의 배가 위인지다. 0번이 빽도 표시가 있는 가락이다. */
export type Sticks = readonly [boolean, boolean, boolean, boolean];
export type YutName = "mo" | "do" | "gae" | "geol" | "yut";

const NAMES = ["mo", "do", "gae", "geol", "yut"] as const;
export const STEPS: Readonly<Record<YutName, number>> = { do: 1, gae: 2, geol: 3, yut: 4, mo: 5 };

export function readSticks(up: Sticks, backDo: boolean): { name: YutName; back: boolean } {
  const count = up.filter(Boolean).length;
  return { name: NAMES[count] ?? "mo", back: backDo && count === 1 && up[0] };
}

/** bits 는 0~65535 네 개다. */
export function throwFrom(bits: readonly [number, number, number, number], backDo: boolean): { up: Sticks; name: YutName; back: boolean } {
  const [a, b, c, d] = bits;
  const up: Sticks = [a < BELLY_UP, b < BELLY_UP, c < BELLY_UP, d < BELLY_UP];
  return { up, ...readSticks(up, backDo) };
}

export function randomBits(): readonly [number, number, number, number] {
  const [a = 0, b = 0, c = 0, d = 0] = crypto.getRandomValues(new Uint16Array(4));
  return [a, b, c, d];
}

export const throwsAgain = (up: Sticks): boolean => {
  const { name } = readSticks(up, false);
  return name === "yut" || name === "mo";
};

/** 윷이나 모 뒤에 던진 것을 앞 차례에 잇는다. */
export function turnsOf(throws: readonly Sticks[]): readonly (readonly Sticks[])[] {
  const turns: Sticks[][] = [];
  let open = false;
  for (const up of throws) {
    if (open) turns.at(-1)?.push(up);
    else turns.push([up]);
    open = throwsAgain(up);
  }
  return turns;
}

const ONES = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"];
const TENS = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];

/** 몇 번째 던진 것인지 읽는 말이다. 「첫 번째」, 「스무 번째」, 「스물한 번째」. */
export function orderWord(count: number): string {
  if (count === 1) return "첫 번째";
  if (count === 20) return "스무 번째";
  if (count >= 100) return `${count}번째`;
  return `${TENS[Math.floor(count / 10)] ?? ""}${ONES[count % 10] ?? ""} 번째`;
}
