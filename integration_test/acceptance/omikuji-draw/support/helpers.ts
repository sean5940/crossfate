/**
 * omikuji-draw 인수 테스트(node·jsdom 두 루트)가 함께 쓰는 도우미다.
 * 도우미는 시험 대상 심볼을 부르기만 하고 상수를 견주지 않는다. 기대값은 `constants.ts` 의 독립 상수에서 온다.
 * jsdom 환경에서 불러도 깨지지 않게 `node:*` 와 `sqliteD1` 은 함수 안에서 동적으로 불러온다.
 * apps/web 의 타입은 `import type` 으로만 가져온다. 런타임 import 는 문구 풀(`OMIKUJI_VERSES_KO`) 하나다.
 */

import { expect, vi } from "vitest";

import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import type { D1Database } from "@/lib/db/d1";
import type { DrawRecord, DrawStore } from "@/server/omikuji/draw-store";
import type { OmikujiDrawIndex } from "@/server/omikuji/grades";
import type { Clock } from "@/server/time";

import { nextHeadersHostModule } from "../../seo-geo-aeo/support/request-host";
import { DRAWS_ENDPOINT, PROD_ORIGIN, T0, TOKEN_COOKIE, type Grade } from "./constants";

export { describeError, found, settle } from "../../open-to-unlock/support/assert-helpers";
export type { Settled } from "../../open-to-unlock/support/assert-helpers";

/** `new Date(iso)` 를 늘 내는 시계 대역이다(ADR-0001 `Clock`). */
export function clockAt(iso: string): Clock {
  return { now: () => new Date(iso) };
}

/** 공백 문자 연속을 공백 하나로 접고 앞뒤 공백을 뗀다. 화면 글은 모두 이 값으로 견준다. */
export function norm(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** 퍼센트 인코딩을 풀고 끝 슬래시 하나를 뗀다. 뿌리 경로는 그대로 둔다. */
export function pathOf(href: string): string {
  const path = decodeURI(new URL(href, PROD_ORIGIN).pathname);
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

/** 요청 키다. `rk(1)` 은 `rk-0000000000000001` 이다. */
export function rk(n: number): string {
  return `rk-${String(n).padStart(16, "0")}`;
}

/** KST 날짜 `day` 에서 k 일 뒤의 KST 날짜(`YYYY-MM-DD`)다. 시험 안에서 따로 계산하는 독립 값이다. */
export function dayPlus(day: string, k: number): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + k)).toISOString().slice(0, 10);
}

/** KST 날짜 `day` 의 hour 시 minute 분을 UTC `Z` ISO 로 바꾼다. */
export function kstTime(day: string, hour: number, minute = 0, second = 0, ms = 0): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d, hour - 9, minute, second, ms)).toISOString();
}

export interface DrawReqOptions {
  requestKey?: string;
  /** `Cookie` 머리 값 전체다. 예: `omikuji_token=<32자>`. 주지 않으면 머리를 달지 않는다. */
  cookie?: string;
  /** 본문 JSON 에 `requestKey` 와 함께 담을 칸이다. */
  extra?: Record<string, unknown>;
  contentType?: string;
  headers?: Record<string, string>;
  /** 주면 JSON 을 만들지 않고 이 글을 본문으로 쓴다. 깨진 본문 시험에 쓴다. */
  rawBody?: string;
}

/** `POST /api/omikuji/draws` 요청이다. 값이 없는 머리는 아예 달지 않는다. */
export function drawReq(options: DrawReqOptions = {}): Request {
  const headers: Record<string, string> = { "content-type": options.contentType ?? "application/json" };
  if (options.cookie !== undefined) headers.cookie = options.cookie;
  Object.assign(headers, options.headers);
  return new Request(PROD_ORIGIN + DRAWS_ENDPOINT, {
    method: "POST",
    headers,
    body: options.rawBody ?? JSON.stringify({ requestKey: options.requestKey, ...options.extra }),
  });
}

/** `Set-Cookie` 글을 이름·값·속성으로 쪼갠다. 글이 없으면 이름·값이 빈 글이고 속성이 비어 있다. */
export function cookieParts(setCookie: string | null): { name: string; value: string; attrs: string[] } {
  if (setCookie === null) return { name: "", value: "", attrs: [] };
  const [first = "", ...rest] = setCookie.split(";").map((piece) => piece.trim());
  const eq = first.indexOf("=");
  return {
    name: eq === -1 ? first : first.slice(0, eq),
    value: eq === -1 ? "" : first.slice(eq + 1),
    attrs: rest,
  };
}

/** `Set-Cookie` 첫 조각 `name=value` 의 값이다. 글이 없으면 빈 글이라 스텁 위에서도 던지지 않는다. */
export function cookieValueOf(setCookie: string | null): string {
  return cookieParts(setCookie).value;
}

export interface SeedRecordInput {
  token: string;
  kstDay: string;
  drawIndex: OmikujiDrawIndex;
  grade: Grade;
  /** 안 주면 문구 풀에서 `retired` 가 아닌 첫 글의 번호다. */
  verseNo?: number;
  /** 안 주면 화면 글에 우연히 나올 수 없는 `draw-id-zz9-<grade>` 다. */
  drawId?: string;
  requestKey?: string;
  issuedAt?: Date;
}

/** 시드 기록 한 건이다. 저장소에 넣는 일은 `seedStore` 가 한다. */
export function seedRecord(input: SeedRecordInput): DrawRecord {
  const verse = OMIKUJI_VERSES_KO[input.grade].find((candidate) => candidate.retired !== true);
  const verseNo = input.verseNo ?? verse?.no;
  if (verseNo === undefined) throw new Error(`문구 풀에 ${input.grade} 단계의 뽑을 수 있는 글이 없다`);
  return {
    drawId: input.drawId ?? `draw-id-zz9-${input.grade}`,
    requestKey: input.requestKey ?? `seed-${input.token.slice(0, 8)}-${input.kstDay}-${input.drawIndex}`,
    token: input.token,
    kstDay: input.kstDay,
    drawIndex: input.drawIndex,
    grade: input.grade,
    verseNo,
    issuedAt: input.issuedAt ?? new Date(kstTime(input.kstDay, 12)),
  };
}

/**
 * 시드 기록을 `issueDraw` 로 저장소에 넣는다. 같은 토큰·날짜의 회차는 1부터 이어져야 한다.
 * 넣은 결과가 새 발급이고 회차가 기록과 같다는 것을 단언해서 어긋나면 assertion 실패로 멈춘다.
 */
export async function seedStore(store: DrawStore, records: readonly DrawRecord[]): Promise<void> {
  const ordered = [...records].sort(
    (a, b) => a.token.localeCompare(b.token) || a.kstDay.localeCompare(b.kstDay) || a.drawIndex - b.drawIndex,
  );
  for (const record of ordered) {
    const label = `시드 ${record.token.slice(0, 4)} ${record.kstDay} ${record.drawIndex}회차`;
    const result = await store.issueDraw({
      drawId: record.drawId,
      requestKey: record.requestKey,
      token: record.token,
      kstDay: record.kstDay,
      grade: record.grade,
      verseNo: record.verseNo,
      issuedAt: record.issuedAt,
    });
    expect(result.kind, `${label} 발급 종류`).toBe("issued");
    if (result.kind === "issued") {
      expect(result.fresh, `${label} 새 발급`).toBe(true);
      expect(result.record.drawIndex, `${label} 회차`).toBe(record.drawIndex);
    }
  }
}

export type StoreKind = "d1" | "file";
/** integration TC 는 두 구현에서 같은 단언으로 돈다. 테스트 이름 끝에 `(d1)`·`(file)` 을 붙인다. */
export const STORE_KINDS: readonly StoreKind[] = ["d1", "file"];

export interface MadeStore {
  kind: StoreKind;
  store: DrawStore;
  /** 파일 저장소의 임시 디렉터리다. d1 이면 null 이다. */
  dir: string | null;
  /** d1 저장소가 쓰는 DB 다. 파일이면 null 이다. */
  db: D1Database | null;
  /** 임시 디렉터리를 지운다. 이미 지웠어도 던지지 않는다. */
  dispose(): Promise<void>;
}

/**
 * 저장소를 만든다. d1 은 이관을 모두 적용한 메모리 SQLite 위의 `createD1DrawStore` 이고 파일은 임시 디렉터리 위의 `createFileDrawStore` 다.
 * d1 의 DB 는 `?NNN` 자리표시를 익명 `?` 로 풀어 주는 기록용 대역(`createRecordingD1`)이라 Node 22.19 에서도 묶인다.
 * d1 은 node 환경 전용이다. jsdom 에서는 `sqliteD1` 의 `createRequire(import.meta.url)` 가 던지므로 widget TC 는 메모리 저장소를 쓴다.
 */
export async function makeStore(kind: StoreKind): Promise<MadeStore> {
  if (kind === "d1") {
    const { createRecordingD1 } = await import("../../open-to-unlock/support/sqlite");
    const { createD1DrawStore } = await import("@/server/omikuji/d1-draw-store");
    const { db } = createRecordingD1();
    return { kind, store: createD1DrawStore(db), dir: null, db, dispose: async () => undefined };
  }
  const { mkdtemp, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { createFileDrawStore } = await import("@/server/omikuji/file-draw-store");
  const dir = await mkdtemp(join(tmpdir(), "omikuji-draw-acceptance-"));
  return {
    kind,
    store: createFileDrawStore(dir),
    dir,
    db: null,
    dispose: () => rm(dir, { recursive: true, force: true }),
  };
}

/**
 * 페이지 기본 export 를 부르는 시험이 쓰는 홀더다. 저장소와 쿠키의 토큰을 시험이 정한다.
 * `vi.mock` 은 호이스팅 때문에 이 파일이 대신 걸 수 없다. 시험 파일이 머리에 아래 줄을 복사한다.
 *
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/helpers")).nextHeadersCookieModule);
 *   vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/helpers")).holderDrawStoreModule(await importOriginal<object>()));
 */
export const drawHolder: { store: DrawStore | null; token: string | null } = { store: null, token: null };

export function resetDrawHolder(): void {
  drawHolder.store = null;
  drawHolder.token = null;
}

/** `getDrawStore` 만 홀더의 저장소를 내도록 바꾼 `draw-store` 모듈이다. */
export function holderDrawStoreModule(original: object): object {
  return {
    ...original,
    getDrawStore: (): DrawStore => {
      if (drawHolder.store === null) throw new Error("drawHolder.store 가 비어 있다. 시험 시작에서 저장소를 넣는다");
      return drawHolder.store;
    },
  };
}

const cookieEntry = (name: string): { name: string; value: string } | undefined =>
  name === TOKEN_COOKIE && drawHolder.token !== null ? { name, value: drawHolder.token } : undefined;

/** `next/headers` 대체다. 호스트는 `setRequestHost` 가 정하고 쿠키는 홀더의 토큰을 `omikuji_token` 으로 낸다. */
export const nextHeadersCookieModule = {
  ...nextHeadersHostModule,
  cookies: async () => ({
    get: (name: string) => cookieEntry(name),
    getAll: () => {
      const entry = cookieEntry(TOKEN_COOKIE);
      return entry === undefined ? [] : [entry];
    },
    has: (name: string) => cookieEntry(name) !== undefined,
    set: () => undefined,
    delete: () => undefined,
  }),
  headers: async () => {
    const headers = await nextHeadersHostModule.headers();
    if (drawHolder.token !== null) headers.set("cookie", `${TOKEN_COOKIE}=${drawHolder.token}`);
    return headers;
  },
};

/** 시스템 시각만 `iso` 로 옮긴다. 페이지 기본 export 처럼 시계를 받지 않는 진입점에 쓴다. 끝에서 `unfreezeNow` 로 되돌린다. */
export function freezeNow(iso: string = T0): void {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(iso));
}

export function unfreezeNow(): void {
  vi.useRealTimers();
}

/** `NEXT_PUBLIC_SITE_URL` 을 운영 주소 대역으로 정한다. 끝에서 `vi.unstubAllEnvs()` 로 되돌린다. */
export function stubProdOrigin(): void {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
}
