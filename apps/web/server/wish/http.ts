/** 1,000원 소원지 API 가 함께 쓰는 답과 주소 꼴이다. */
import { json } from "@/server/bell/request";
import { newShareId } from "@/server/omikuji/share-id";

const ID_PATTERN = /^[0-9A-Za-z]{12}$/;
const KEY_PATTERN = /^[0-9A-Za-z]{24}$/;

export const newWishId = (): string => newShareId();
/** 링크에 쓰는 열쇠다. 번호보다 두 배 길다. */
export const newWishKey = (): string => newShareId() + newShareId();
export const isWishId = (value: unknown): value is string => typeof value === "string" && ID_PATTERN.test(value);
export const isWishKey = (value: unknown): value is string => typeof value === "string" && KEY_PATTERN.test(value);

export const notFound = () => json(404, { code: "not_found" });
export const busy = () => json(429, { code: "busy" });

/** 저장소 오류에는 글과 열쇠가 섞일 수 있어서 어디서 났는지와 오류 이름만 남긴다. */
export function failed(where: string, error: unknown): Response {
  if (error instanceof Error && /no such table/i.test(error.message)) {
    console.warn(`[wish] ${where}: 소원지 표가 없습니다. 0017_bell_paid_wishes.sql 이관을 적용해야 합니다`);
    return json(503, { code: "no_table" });
  }
  console.error(`[wish] ${where} 실패: ${error instanceof Error ? error.name : "unknown"}`);
  return json(500, { code: "store_failed" });
}

/** 본문이 JSON 객체가 아니면 빈 객체다. */
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
}
