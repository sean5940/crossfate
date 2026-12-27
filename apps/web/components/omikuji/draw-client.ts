/**
 * 뽑기 요청과 방금 뽑은 결과 표시다 (ADR-0035 6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 처리기 모듈(`handle-draw.ts`)에서는 타입만 가져온다. 값을 가져오면 문구 풀이 클라이언트 번들에 딸려 온다.
 */

import { publicPath } from "../../i18n/public-path";
import type { DateKey } from "../../server/fortune-calendar/kst-period";
import {
  OMIKUJI_GRADES,
  OMIKUJI_SLIP_GRADE_VALUES,
  OMIKUJI_VISITS,
  type OmikujiAnyGrade,
  type OmikujiDrawIndex,
  type OmikujiInput,
  type OmikujiVisit,
} from "../../server/omikuji/grades";
import type { DrawResponse } from "../../server/omikuji/handle-draw";
import type { OmikujiLocale } from "../../server/omikuji/paths";

import { OMIKUJI_RENDERS, type OmikujiRender } from "./render-variant";

/**
 * `grade` 는 발급 응답 머리글(`OMIKUJI_GRADE_HEADER`)에서 읽는다. 머리글이 없거나 허용 등급 밖이면 칸을 두지 않는다.
 * 쪽지 열 등급과 옛 일곱 단계를 모두 받는다. 화면은 이 값으로 번호·등급을 정하지 않는다(번호는 본문 `stickNo`).
 */
export type PostDrawResult =
  | { kind: "issued"; body: Extract<DrawResponse, { status: "issued" }>; grade?: OmikujiAnyGrade }
  | { kind: "exhausted"; body: Extract<DrawResponse, { status: "exhausted" }> }
  | { kind: "server_failed" }
  | { kind: "network_failed" };

/** `OMIKUJI_DRAWS_ENDPOINT` 와 같은 값이다. 시험이 둘이 같은지 본다. */
const DRAWS_ENDPOINT = "/api/omikuji/draws";

const DRAW_INDEXES: readonly unknown[] = [1, 2, 3];
const INPUTS: readonly unknown[] = ["shake", "alt"];
const VISITS: readonly unknown[] = OMIKUJI_VISITS;
const GRADES: readonly unknown[] = [...OMIKUJI_SLIP_GRADE_VALUES, ...OMIKUJI_GRADES];
const RENDERS: readonly unknown[] = OMIKUJI_RENDERS;

/** `OMIKUJI_GRADE_HEADER`(handle-draw) 와 같은 값이다. 처리기에서 값을 가져오지 않으려고 따로 적는다. 시험이 둘이 같은지 본다. */
export const GRADE_HEADER = "x-omikuji-grade";

function isIssuedBody(body: Record<string, unknown>): body is Extract<DrawResponse, { status: "issued" }> {
  return (
    body.status === "issued" &&
    typeof body.kstDay === "string" &&
    DRAW_INDEXES.includes(body.drawIndex) &&
    typeof body.remaining === "number" &&
    typeof body.resultPath === "string" &&
    typeof body.replay === "boolean" &&
    VISITS.includes(body.visit) &&
    (body.stickNo === undefined || (typeof body.stickNo === "number" && Number.isInteger(body.stickNo)))
  );
}

function isExhaustedBody(body: Record<string, unknown>): body is Extract<DrawResponse, { status: "exhausted" }> {
  return body.status === "exhausted" && typeof body.kstDay === "string" && typeof body.lastResultPath === "string";
}

/**
 * 본문은 { requestKey } 하나다. reject 는 network_failed, 409 는 exhausted, 그 밖 2xx 밖은 server_failed 다.
 * 응답 본문이 약속한 꼴이 아니면 server_failed 다. `fetchImpl` 이 없으면 부를 때마다 `globalThis.fetch` 를 읽는다.
 */
export async function postDraw(requestKey: string, fetchImpl?: typeof fetch, endpoint: string = DRAWS_ENDPOINT): Promise<PostDrawResult> {
  let response: Response;
  try {
    response = await (fetchImpl ?? globalThis.fetch)(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ requestKey }),
    });
  } catch {
    return { kind: "network_failed" };
  }
  if (response.status !== 409 && !response.ok) return { kind: "server_failed" };
  const body: unknown = await response.json().catch(() => null);
  if (typeof body !== "object" || body === null) return { kind: "server_failed" };
  const fields = body as Record<string, unknown>;
  if (response.status === 409) return isExhaustedBody(fields) ? { kind: "exhausted", body: fields } : { kind: "server_failed" };
  if (!isIssuedBody(fields)) return { kind: "server_failed" };
  // 머리글을 못 읽어도 발급은 발급이다. 등급 없이 SVG 막대 순서대로 간다.
  let grade: string | null = null;
  try {
    grade = response.headers.get(GRADE_HEADER);
  } catch {
    grade = null;
  }
  return GRADES.includes(grade) ? { kind: "issued", body: fields, grade: grade as OmikujiAnyGrade } : { kind: "issued", body: fields };
}

export const FRESH_DRAW_KEY = "omikuji:fresh";

/** sessionStorage 에 둔다. 실패해도 던지지 않는다. */
export function rememberFreshDraw(
  entry: { kstDay: DateKey; drawIndex: OmikujiDrawIndex; input: OmikujiInput; visit: OmikujiVisit; render: OmikujiRender },
  storage?: Storage,
): void {
  try {
    (storage ?? window.sessionStorage).setItem(FRESH_DRAW_KEY, JSON.stringify(entry));
  } catch {
    // 사생활 보호 모드처럼 저장소를 못 쓰면 새 발급 표시 없이 결과로 간다.
  }
}

/** 꺼내며 지운다. 날짜·회차가 다르거나 값이 허용 셋 밖이거나 render 가 없으면 null 이다. */
export function takeFreshDraw(
  kstDay: DateKey,
  drawIndex: OmikujiDrawIndex,
  storage?: Storage,
): { input: OmikujiInput; visit: OmikujiVisit; render: OmikujiRender } | null {
  try {
    const store = storage ?? window.sessionStorage;
    const raw = store.getItem(FRESH_DRAW_KEY);
    if (raw === null) return null;
    store.removeItem(FRESH_DRAW_KEY);
    const entry: unknown = JSON.parse(raw);
    if (typeof entry !== "object" || entry === null) return null;
    const { kstDay: day, drawIndex: index, input, visit, render } = entry as Record<string, unknown>;
    if (day !== kstDay || index !== drawIndex || !INPUTS.includes(input) || !VISITS.includes(visit) || !RENDERS.includes(render)) return null;
    return { input: input as OmikujiInput, visit: visit as OmikujiVisit, render: render as OmikujiRender };
  } catch {
    return null;
  }
}

/** 이 탭에서 마지막으로 받은 뽑기 응답이다. 문서를 떠나면 사라진다. 경로에는 언어가 없다. */
let lastAnswer: { kstDay: DateKey; remaining: number; lastResultPath: string | null } | null = null;

export function rememberRemaining(answer: NonNullable<typeof lastAnswer>): void {
  lastAnswer = answer;
}

/**
 * 화면이 받은 남은 횟수가 뽑기 전 것이면 마지막 응답의 값으로 바꾼다. 메뉴가 산통 화면을 미리 받아 두므로
 * 뽑고 돌아온 사람에게 줄기 전 숫자가 보일 수 있다. 하루 안에서는 줄기만 해서 작은 쪽이 맞다.
 */
export function latestRemaining(
  { remaining, lastResultPath }: { remaining: number; lastResultPath: string | null },
  today: DateKey,
  locale: OmikujiLocale,
): { remaining: number; lastResultPath: string | null } {
  if (lastAnswer === null || lastAnswer.kstDay !== today || lastAnswer.remaining >= remaining) return { remaining, lastResultPath };
  const path = lastAnswer.lastResultPath;
  return { remaining: lastAnswer.remaining, lastResultPath: path === null ? null : publicPath(locale, path) };
}
