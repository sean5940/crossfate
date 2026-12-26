/**
 * 1,000원 소원지가 이 브라우저에 남기는 것이다. 쓰던 글은 `sessionStorage`, 같이 빈 번호와 내 소원지의 열쇠는 `localStorage` 에 둔다.
 * 저장소를 막아 둔 브라우저에서는 아무것도 남지 않고 화면은 그대로 돈다.
 */
import { isWishWhom } from "@/lib/wish/product";

const DRAFT = "wish:draft";
const PRAYED = "wish:prayed";
const MINE = "wish:mine";
/** 같이 빈 번호를 이만큼만 기억한다. 한 줄에 보이는 종이보다 넉넉하다. */
const PRAYED_LIMIT = 500;

export interface WishDraft {
  text: string;
  /** 무료 소원지에서 가져온 글이다. */
  carried: boolean;
  /** 가져온 그대로의 글이다. 고친 뒤 종 화면에서 같은 글로 다시 와도 덮어쓰지 않게 한다. */
  from: string | null;
  whom: number | null;
  open: boolean | null;
  /** 결제창을 한 번 연 소원지의 열쇠다. 다시 결제할 때 같은 결제 번호를 쓰게 한다. */
  key: string | null;
}

export interface MyWishKey {
  id: string;
  key: string;
}

export const EMPTY_DRAFT: WishDraft = { text: "", carried: false, from: null, whom: null, open: null, key: null };

type Where = "localStorage" | "sessionStorage";

function read(where: Where, name: string): unknown {
  try {
    return JSON.parse(window[where].getItem(name) ?? "null");
  } catch {
    return null;
  }
}

function write(where: Where, name: string, value: unknown): void {
  try {
    if (value === null) window[where].removeItem(name);
    else window[where].setItem(name, JSON.stringify(value));
  } catch {
    // 저장소를 막아 둔 브라우저다. 화면은 저장 없이 돈다.
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

export function readDraft(): WishDraft {
  const saved = read("sessionStorage", DRAFT);
  if (!isRecord(saved)) return EMPTY_DRAFT;
  const { text, carried, from, whom, open, key } = saved;
  return {
    text: typeof text === "string" ? text : "",
    carried: carried === true,
    from: typeof from === "string" ? from : null,
    whom: isWishWhom(whom) ? whom : null,
    open: typeof open === "boolean" ? open : null,
    key: typeof key === "string" ? key : null,
  };
}

export const writeDraft = (draft: WishDraft): void => write("sessionStorage", DRAFT, draft);
export const clearDraft = (): void => write("sessionStorage", DRAFT, null);

export const readPrayed = (): string[] => listOf(read("localStorage", PRAYED)).filter((id): id is string => typeof id === "string");
export const keepPrayed = (id: string): void => write("localStorage", PRAYED, [id, ...readPrayed().filter((had) => had !== id)].slice(0, PRAYED_LIMIT));

/** 나중에 건 것이 먼저 온다. */
export const readMine = (): MyWishKey[] =>
  listOf(read("localStorage", MINE)).filter((mine): mine is MyWishKey => isRecord(mine) && typeof mine.id === "string" && typeof mine.key === "string");
export function keepMine({ id, key }: MyWishKey): void {
  const mine = readMine();
  if (!mine.some((had) => had.id === id)) write("localStorage", MINE, [{ id, key }, ...mine]);
}
export const dropMine = (id: string): void => write("localStorage", MINE, readMine().filter((had) => had.id !== id));
