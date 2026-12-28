/** 소원지 화면이 저희 서버에 묻는 길이다. 전해지지 않으면 `null` 이다. 글과 열쇠는 이 길 밖으로 보내지 않는다. */
import type { WishLineAnswer, WishPrayAnswer, WishReportAnswer } from "@/server/wish/room";
import type { WishConfirmAnswer, WishStartAnswer, WishStartRefusal } from "@/server/wish/start";
import type { WishSheet } from "@/server/wish/view";
import type { WishOnLine } from "@/server/wish/wish-store";

export type WishTarget = { id: string } | { key: string };

async function ask(path: string, body?: object): Promise<Response | null> {
  try {
    return await fetch(`/api/wish${path}`, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    return null;
  }
}

async function answerOf<T>(response: Response | null): Promise<T | null> {
  if (response === null || !response.ok) return null;
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function readWishLine(): Promise<WishOnLine[]> {
  return (await answerOf<WishLineAnswer>(await ask("/line")))?.wishes ?? [];
}

/** `gone` 은 그런 소원지가 없다는 뜻이다. 지운 뒤에도 그렇다. */
export async function readWishSheet(key: string): Promise<WishSheet | "gone" | null> {
  const response = await ask(`/${key}`);
  return response?.status === 404 ? "gone" : await answerOf<WishSheet>(response);
}

export async function takeDownWish(key: string): Promise<WishSheet | null> {
  return await answerOf<WishSheet>(await ask(`/${key}/down`, {}));
}

/** 묻지 못했으면 아직 모르는 것이라 `checking` 이다. */
export async function confirmWishPayment(key: string): Promise<WishConfirmAnswer["state"]> {
  return (await answerOf<WishConfirmAnswer>(await ask(`/${key}/confirm`, {})))?.state ?? "checking";
}

/** `gone` 은 그사이 내려갔다는 뜻이다. 다시 눌러도 되지 않는다. */
export async function prayWith(target: WishTarget): Promise<number | "busy" | "gone" | null> {
  const response = await ask("/pray", target);
  if (response?.status === 404) return "gone";
  return response?.status === 429 ? "busy" : ((await answerOf<WishPrayAnswer>(response))?.prayed ?? null);
}

/** 참이면 가렸고 거짓이면 이미 확인을 마친 글이다. `gone` 은 그사이 내려갔다는 뜻이다. */
export async function reportWish(target: WishTarget): Promise<boolean | "gone" | null> {
  const response = await ask("/report", target);
  return response?.status === 404 ? "gone" : ((await answerOf<WishReportAnswer>(response))?.hidden ?? null);
}

export interface WishOrderBody {
  whom: number;
  open: boolean;
  text: string;
  key: string | null;
  /** 세 문서의 새 판을 먼저 적용하는 데 동의했다. 화면이 그 동의를 받은 때만 넣는다. */
  early?: true;
}
/** `closed` 는 그사이 판매가 닫혔다는 뜻이다. */
export type WishOrderRefusal = WishStartRefusal | "closed";

export async function startWishPayment({ key, ...order }: WishOrderBody): Promise<WishStartAnswer | { code: WishOrderRefusal }> {
  const response = await ask("", { agreed: true, ...order, ...(key === null ? {} : { key }) });
  const answer = await answerOf<WishStartAnswer>(response);
  if (answer !== null) return answer;
  if (response === null || response.status >= 500) return { code: "no_payment" };
  if (response.status === 404) return { code: "closed" };
  const refused = (await response.json().catch(() => null)) as { code?: WishStartRefusal } | null;
  return { code: refused?.code ?? "no_payment" };
}
