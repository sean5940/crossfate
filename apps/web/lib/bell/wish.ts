/** 모두의 소원줄의 순수 모듈이다. 소원 번호, 줄과 차례 셈, 화면에서 종이가 걸리는 자리를 정한다. */
import type { KrColorToken } from "@/lib/design/kr-tokens";

/** 한 철의 이름이다. 저장소의 키라서 다음 해에는 새 줄이 된다. */
export const WISH_SEASON = "2027";
/** 2027년 정월대보름(2월 21일)이 끝나는 때다. 한국 시간이다. */
export const WISH_END = new Date("2027-02-22T00:00:00+09:00");
/** 소원지가 걸려 있는 마지막 날 */
export const WISH_LAST_DAY = { year: 2027, month: 2, day: 21 };

export const WISH_COUNT = 12;
/** 한 줄에 걸리는 장수다. 제야의 종을 치는 횟수와 같다. */
export const WISH_ROW = 33;
/** 저장소가 기억하는 최근 차례의 길이다. 두 줄치다. */
export const WISH_RECENT = WISH_ROW * 2;
/** 말로는 못 할 소원이다. 접힌 종이로 걸린다. */
export const SECRET_WISH = 12;

/** 소원마다 정해진 종이 빛깔이다. 조각보의 여섯 빛깔을 돌려 쓴다. */
const PAPERS: readonly KrColorToken[] = [
  "kr-saemosi",
  "kr-jagae-pink",
  "kr-chija-mid",
  "kr-yeonssuk",
  "kr-yeonjjok",
  "kr-jagae-violet",
  "kr-chija-mid",
  "kr-jagae-pink",
  "kr-yeonssuk",
  "kr-yeonjjok",
  "kr-jagae-violet",
  "kr-saemosi",
];

export function wishPaper(wish: number): KrColorToken {
  return PAPERS[wish - 1] ?? "kr-saemosi";
}

export function isWish(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= WISH_COUNT;
}

/** 주소의 `w`(친구가 보낸 소원 번호)를 읽는다. 모르는 값이면 null 이다. */
export function readSentWish(value: string | readonly string[] | null | undefined): number | null {
  if (typeof value !== "string" || !/^\d{1,2}$/.test(value)) return null;
  const wish = Number(value);
  return isWish(wish) ? wish : null;
}

/** 소원 번호를 최근 차례 글의 글자 하나로 바꾼다(1~12 → a~l). */
export function wishLetter(wish: number): string {
  return String.fromCharCode(96 + wish);
}

function letterWish(letter: string): number {
  return letter.charCodeAt(0) - 96;
}

/** `ordinal` 번째 장이 걸린 줄과 그 줄 안의 차례다. 둘 다 1부터 센다. */
export function wishPlace(ordinal: number): { row: number; nth: number } {
  return { row: Math.floor((ordinal - 1) / WISH_ROW) + 1, nth: ((ordinal - 1) % WISH_ROW) + 1 };
}

/** 지금 채우는 줄이다. 막 다 찬 줄은 다음 장이 걸릴 때까지 그대로 보인다. */
export function currentRow(total: number, recent: string): { row: number; wishes: number[]; left: number } {
  if (total === 0) return { row: 1, wishes: [], left: WISH_ROW };
  const { row, nth } = wishPlace(total);
  return { row, wishes: [...recent.slice(-nth)].map(letterWish), left: WISH_ROW - nth };
}

export interface WishLayout {
  width: number;
  height: number;
  /** 종이 한 장의 폭과 길이 */
  paper: { width: number; length: number };
  /** 이웃한 두 종이의 사이 */
  pitch: number;
  /** 늘어진 새끼줄의 단마다의 높이를 주는 함수다. */
  tiers: readonly { ropeY: (x: number) => number }[];
  /** 차례마다 매듭의 자리 */
  slots: readonly { x: number; y: number; tier: number }[];
  /** 종이 사이에 늘어뜨리는 짚의 자리와 길이 */
  straws: readonly { x: number; tier: number; long: number; seed: number }[];
  /** 새끼줄의 굵기 */
  rope: number;
  /** 늘어진 자락의 폭이 `paper.width`(매듭의 폭)의 몇 배인지. 글을 적는 넓은 종이에만 있다. */
  strip?: number;
  /** 종이에 적는 글의 크기와 줄 간격, 매듭에서 글 가운데까지의 거리. 없으면 글을 적지 않는다. */
  letter?: { size: number; line: number; y: number };
}

/** 종이 한 장을 누르는 자리다. 이웃과 겹치지 않게 종이 사이만큼 넓다. */
export function slotBox(layout: WishLayout, i: number): { left: number; top: number; width: number; height: number } {
  const slot = layout.slots[i];
  return { left: (slot?.x ?? 0) - layout.pitch / 2, top: (slot?.y ?? 0) - 12, width: layout.pitch, height: layout.paper.length + 20 };
}

/** 폭에 맞춰 새끼줄을 늘어뜨린다. 좁으면 한 가닥이 세 번 늘어지고 넓으면 한 번에 걸친다. */
export function wishLayout(width: number): WishLayout {
  const columns = width >= 820 ? 33 : width >= 560 ? 17 : 11;
  const margin = width * 0.045;
  const pitch = (width - margin * 2) / columns;
  const paperWidth = Math.min(27, pitch * 0.74);
  const paper = { width: paperWidth, length: paperWidth * 2.75 };
  const count = Math.ceil(WISH_ROW / columns);
  const sag = columns === 33 ? 46 : 15;
  const step = paper.length + 38;
  const tiers = Array.from({ length: count }, (_, tier) => {
    const top = 24 + tier * step;
    // 단마다 처진 곳이 조금씩 달라야 손으로 맨 줄로 보인다.
    const lean = [0.06, -0.08, 0.05][tier % 3] ?? 0;
    return {
      ropeY: (x: number) => {
        const u = (x / width) * 2 - 1;
        return top + sag * (1 - u * u) * (1 + lean * u * 2) + u * lean * 40;
      },
    };
  });
  const slots = Array.from({ length: WISH_ROW }, (_, i) => {
    const tier = Math.floor(i / columns);
    const x = margin + pitch * ((i % columns) + 0.5);
    return { x, y: tiers[tier]?.ropeY(x) ?? 0, tier };
  });
  const straws = slots.flatMap(({ x, tier }, i) => (i % 4 === 1 ? [{ tier, x: x + pitch / 2, long: paper.length * (0.42 + ((i * 37) % 10) / 40), seed: i + 5 }] : []));
  // 마지막 단의 종이가 가장 처진 곳에서 끝나는 데까지다.
  return { width, height: 24 + (count - 1) * step + sag + paper.length + 24, paper, pitch, tiers, slots, straws, rope: 9 };
}
