/**
 * 그룹 시험 도우미다. 테스트 파일이 아니다 (ADR-0007 6절 `__tests__/fixtures.ts`).
 *
 * Source 배치 확인(impl 문서 N절 행 11·12·19): 소유 쿠키는 `own_<결과 id>=<HMAC-SHA256(OWNER_SECRET, 결과 id) base64url>` 이다.
 * 서명 함수 `sign` 은 `lib/ownership.ts` 안에서만 쓰여 같은 알고리즘을 여기에 둔다 (`apps/web/lib/ownership.ts:18-66`).
 * 초대 입력 칸은 `app/actions.ts:35-62` 의 `date`·`time`·`unknownTime`·`locale` 등이다.
 */

import type { BirthDate } from "@/server/fortune-calendar/calendar-math";

const COOKIE_PREFIX = "own_";

async function sign(id: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(id));
  return Buffer.from(mac).toString("base64url");
}

/** 결과 id 마다 소유 쿠키를 만들어 `; ` 로 이은 Cookie 헤더 값이다. `process.env.OWNER_SECRET` 이 있어야 한다. */
export async function ownershipCookieHeader(resultIds: readonly string[]): Promise<string> {
  const key = process.env.OWNER_SECRET;
  if (!key) throw new Error("ownershipCookieHeader: process.env.OWNER_SECRET 이 없어 소유 쿠키를 서명할 수 없다.");
  const pairs = await Promise.all(resultIds.map(async (id) => `${COOKIE_PREFIX}${id}=${await sign(id, key)}`));
  return pairs.join("; ");
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, "0");
}

/** 기존 초대 입력 칸을 채운 폼이다. 출생 시각은 모름으로 둔다. */
export function fixtureJoinForm(input: { requestId: string; locale: string; birth: BirthDate }): FormData {
  const form = new FormData();
  form.set("requestId", input.requestId);
  form.set("locale", input.locale);
  form.set("date", `${pad(input.birth.year, 4)}-${pad(input.birth.month, 2)}-${pad(input.birth.day, 2)}`);
  form.set("unknownTime", "on");
  return form;
}
