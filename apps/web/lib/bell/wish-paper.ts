/**
 * 「내 줄」 의 순수 모듈이다. 내가 건 소원지와 친구가 보낸 소원지를 이 브라우저에만 남기고 한 줄에 걸 자리를 정한다.
 * 모두의 소원줄(`wish-room.ts`)에 건 장도 여기에 함께 남아 두 줄을 오가도 내가 건 것은 그대로 보인다. 서버에는 아무것도 보내지 않는다.
 */
import { isOwnWish } from "./own-wish";
import { SECRET_WISH, WISH_SEASON, isWish, type WishLayout } from "./wish";

/** 줄에 걸린 한 장이다. `day` 는 걸린 날(이 기기의 날짜)이다. */
export interface HungPaper {
  wish: number;
  day: string;
  from?: "friend";
  /** 직접 쓴 글이다. 번호는 늘 말로는 못 할 소원이다. 이 브라우저 밖으로 나가지 않는다. */
  own?: string;
}

const PAPERS_KEY = `bell:paper:${WISH_SEASON}`;
/** 줄에 남는 장수다. 넘으면 오래된 것부터 내린다. */
export const MY_PAPERS = 33;
export const FRIEND_PAPERS = 3;

const isMine = (paper: HungPaper) => paper.from === undefined;

function isPaper(value: unknown): value is HungPaper {
  if (typeof value !== "object" || value === null) return false;
  const { wish, day, from, own } = value as Partial<HungPaper>;
  if (own !== undefined && (wish !== SECRET_WISH || from !== undefined || !isOwnWish(own))) return false;
  return isWish(wish) && typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) && (from === undefined || from === "friend");
}

/** 저장소를 읽을 수 없으면 null 이다. */
export function readPapers(): readonly HungPaper[] | null {
  try {
    const saved: unknown = JSON.parse(globalThis.localStorage.getItem(PAPERS_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(isPaper) : [];
  } catch (error) {
    // 글이 깨졌으면 빈 줄로 다시 시작한다.
    return error instanceof SyntaxError ? [] : null;
  }
}

/** 남기지 못하면 거짓이다. 그러면 이번 방문 동안만 줄에 걸려 있다. */
export function writePapers(papers: readonly HungPaper[]): boolean {
  try {
    globalThis.localStorage.setItem(PAPERS_KEY, JSON.stringify(papers));
    return true;
  } catch {
    return false;
  }
}

/** 그날 내가 건 장의 자리(0부터)다. 없으면 -1 이다. */
export function hungOn(papers: readonly HungPaper[], day: string): number {
  return papers.findIndex((paper) => isMine(paper) && paper.day === day);
}

/** 오래된 것부터 내려 내 것과 친구 것의 장수를 지킨다. */
function trim(papers: readonly HungPaper[]): readonly HungPaper[] {
  let mine = papers.filter(isMine).length - MY_PAPERS;
  let friends = papers.length - papers.filter(isMine).length - FRIEND_PAPERS;
  return papers.filter((paper) => (isMine(paper) ? (mine -= 1) < 0 : (friends -= 1) < 0));
}

/** 하루에 한 장이다. 그날 이미 걸었으면 받은 줄을 그대로 돌려준다. */
export function hangMine(papers: readonly HungPaper[], wish: number, day: string, own?: string): readonly HungPaper[] {
  return hungOn(papers, day) >= 0 ? papers : trim([...papers, { wish, day, own }]);
}

/**
 * 모두의 소원줄에 건 장을 내 줄에도 남긴다. 줄을 다시 내 줄로 돌려도 건 것이 사라지지 않는다.
 * 모두의 줄을 여는 날에는 내 줄에 이미 건 사람도 한 장 더 걸 수 있어 하루에 두 장이 될 수 있다.
 */
export function keepShared(papers: readonly HungPaper[], wish: number, day: string, own?: string): readonly HungPaper[] {
  const kept = papers.some((paper) => isMine(paper) && paper.day === day && paper.wish === wish && paper.own === own);
  return kept ? papers : trim([...papers, { wish, day, own }]);
}

/** 내가 건 것만 나중 것부터 낸다. */
export function myPapers(papers: readonly HungPaper[]): readonly HungPaper[] {
  return papers.filter(isMine).reverse();
}

/** 친구가 보낸 소원을 건다. 같은 주소를 다시 열어도 한 장이다. */
export function hangFriends(papers: readonly HungPaper[], wish: number, day: string): readonly HungPaper[] {
  return friendsPaper(papers, wish) >= 0 ? papers : trim([...papers, { wish, day, from: "friend" }]);
}

export function friendsPaper(papers: readonly HungPaper[], wish: number): number {
  return papers.findIndex((paper) => !isMine(paper) && paper.wish === wish);
}

/** 바로 옆에 걸린 친구의 장이다. 양옆이면 먼저 걸린 왼쪽이다. */
export function friendBeside(papers: readonly HungPaper[], i: number): "left" | "right" | null {
  if (papers[i - 1]?.from === "friend") return "left";
  return papers[i + 1]?.from === "friend" ? "right" : null;
}

/** 줄 구획의 높이다. 장수가 늘어도 아래 단추가 밀리지 않게 늘 같다. */
export const PAPER_LINE_HEIGHT = 336;
/** 이 장수까지는 글이 읽히는 큰 종이로 건다. */
const LARGE_SEATS = 2;

/** `seats` 는 걸린 장수에 오늘 걸 빈자리를 더한 수다. */
export function paperLayout(width: number, seats: number): WishLayout {
  return seats <= LARGE_SEATS ? largeLayout(width, Math.max(1, seats)) : rowLayout(width, seats);
}

function droop(width: number, top: number, sag: number, lean: number): (x: number) => number {
  return (x) => {
    const u = (x / width) * 2 - 1;
    return top + sag * (1 - u * u) + u * lean;
  };
}

/** 한두 장이다. 종이마다 소원 글을 적는다. */
function largeLayout(width: number, seats: number): WishLayout {
  const gap = 18;
  const strip = Math.min(152, (width - 32 - gap) / 2);
  const paper = { width: strip * 0.62, length: 228 };
  const ropeY = droop(width, 32, 20, 3);
  const slots = Array.from({ length: seats }, (_, i) => {
    const x = width / 2 + (i - (seats - 1) / 2) * (strip + gap);
    return { x, y: ropeY(x), tier: 0 };
  });
  const straws = width < 560 && seats === LARGE_SEATS ? [] : [0.13, 0.86].map((u, i) => ({ tier: 0, x: width * u, long: 88 - i * 14, seed: i + 4 }));
  return {
    width,
    height: PAPER_LINE_HEIGHT,
    paper,
    pitch: strip + gap,
    tiers: [{ ropeY }],
    slots,
    straws,
    rope: 17,
    strip: strip / paper.width,
    letter: { size: strip * 0.102, line: strip * 0.158, y: paper.length * 0.6 },
  };
}

/** 석 장부터는 글 없이 좁은 종이로 건다. 단을 나눠 서른여섯 장까지 겹치지 않는다. */
function rowLayout(width: number, seats: number): WishLayout {
  const wide = width >= 560;
  const tierCount = seats <= (wide ? 12 : 6) ? 1 : seats <= (wide ? 24 : 14) ? 2 : 3;
  const single = tierCount === 1;
  const columns = Math.ceil(seats / tierCount);
  const room = width * 0.92;
  const pitch = Math.min(room / columns, 118);
  const step = (PAPER_LINE_HEIGHT - 26) / tierCount;
  const sag = single ? 24 : 14;
  const top = single ? 40 : 22;
  const paperWidth = single ? Math.min(pitch * 0.7, 78) : Math.min(pitch * 0.7, (step - sag - 26) / 2.75);
  // 한 단이면 아래가 비지 않게 종이를 길게 늘어뜨린다.
  const paper = { width: paperWidth, length: single ? Math.min(210, paperWidth * 4.2) : paperWidth * 2.75 };
  const tiers = Array.from({ length: tierCount }, (_, tier) => ({ ropeY: droop(width, top + tier * step, sag, tier % 2 === 0 ? 3 : -4) }));
  const left = (width - pitch * columns) / 2;
  const slots = Array.from({ length: seats }, (_, i) => {
    const tier = Math.floor(i / columns);
    const x = left + pitch * ((i % columns) + 0.5);
    return { x, y: tiers[tier]?.ropeY(x) ?? 0, tier };
  });
  const straws = slots.flatMap(({ x, tier }, i) => (i % 3 === 1 ? [{ tier, x: x + pitch / 2, long: paper.length * (0.42 + ((i * 37) % 10) / 40), seed: i + 5 }] : []));
  return { width, height: PAPER_LINE_HEIGHT, paper, pitch, tiers, slots, straws, rope: single ? 14 : 10 };
}
