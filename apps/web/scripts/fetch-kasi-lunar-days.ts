/**
 * 한국천문연구원(KASI) 음양력 정보에서 날마다의 음력 날짜와 간지를 받아 인수 시험의 기준값 파일을 쓴다(Product ADR-0071).
 * 사람이 돌린다. 운영 코드·빌드·CI 는 부르지 않는다.
 *
 * 종료 코드: 0 성공, 1 인증키 없음·인자 오류·응답 오류. 도중에 실패하면 파일을 쓰지 않는다.
 * 인증키는 환경 변수로만 읽고 출력·로그·오류 메시지에 싣지 않는다.
 *
 * 응답 칸 이름은 문서로 알려진 값이고 실제 응답으로 확인하지 않았다. 첫 실행에서 어긋나면 `FIELD` 만 고친다.
 */

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";

const USAGE =
  "사용법: KASI_SERVICE_KEY=<인증키> node apps/web/scripts/fetch-kasi-lunar-days.ts --months <YYYY-MM>[,<YYYY-MM>..<YYYY-MM>] --out <경로>";

const ENDPOINT = "https://apis.data.go.kr/B090041/openapi/service/LrsrCldInfoService/getLunCalInfo";

const FIELD = {
  year: "lunYear",
  month: "lunMonth",
  day: "lunDay",
  leap: "lunLeapmonth",
  iljin: "lunIljin",
  secha: "lunSecha",
  wolgeon: "lunWolgeon",
} as const;

export interface LunarDayRow {
  /** 양력 날짜 `YYYY-MM-DD`. */
  date: string;
  lunar: { year: number; month: number; day: number; leap: boolean };
  /** 간지는 한자를 뺀 한글 두 글자다. */
  iljin: string;
  secha: string;
  /** 윤달 응답에 월건이 없으면 빈 문자열이다. */
  wolgeon: string;
}

/** 오류 글에 주소째 실릴 수 있는 인증키를 가린다. */
function scrub(text: string, key: string): string {
  return text
    .replace(/serviceKey=[^&\s"']*/gi, "serviceKey=***")
    .split(encodeURIComponent(key))
    .join("***")
    .split(key)
    .join("***");
}

/** 칸 하나를 읽어 모양을 확인한다. 틀린 기준값을 쓰느니 어느 칸이 이상한지 알리고 멈춘다. */
function readField(item: Record<string, unknown>, name: string, pattern: RegExp): string {
  const text = String(item[name] ?? "").trim();
  const matched = pattern.exec(text);
  if (matched === null) throw new Error(`응답의 ${name} 칸을 읽을 수 없다: "${text}"`);
  return matched[1] ?? "";
}

const NUMBER = /^(\d+)$/;
/** `갑자` 또는 한자 괄호가 붙은 꼴에서 한글 두 글자만 잡는다. */
const GANJI = /^([가-힣]{2})(?:\s*\([^)]*\))?$/;
const GANJI_OR_EMPTY = /^(?:([가-힣]{2})(?:\s*\([^)]*\))?)?$/;

/** 하루치 응답 본문을 기준값 파일의 한 줄로 바꾼다. */
export function parseLunarDay(date: string, bodyText: string): LunarDayRow {
  let body: {
    response?: {
      header?: { resultCode?: unknown; resultMsg?: unknown };
      body?: { items?: { item?: Record<string, unknown> | Record<string, unknown>[] } | "" };
    };
  };
  try {
    body = JSON.parse(bodyText);
  } catch {
    // 인증키가 틀리면 `_type=json` 을 줘도 XML 오류 본문이 올 수 있다.
    throw new Error(`응답이 JSON 이 아니다: ${bodyText.slice(0, 200)}`);
  }
  const header = body.response?.header;
  if (String(header?.resultCode ?? "") !== "00") {
    throw new Error(`응답 코드 ${String(header?.resultCode ?? "없음")}: ${String(header?.resultMsg ?? "")}`);
  }
  const items = body.response?.body?.items;
  const found = items === "" || items === undefined ? undefined : items.item;
  const item = Array.isArray(found) ? found[0] : found;
  if (item === undefined) throw new Error("응답에 항목이 없다");

  const leap = readField(item, FIELD.leap, /^([윤평])$/) === "윤";
  return {
    date,
    lunar: {
      year: Number(readField(item, FIELD.year, NUMBER)),
      month: Number(readField(item, FIELD.month, NUMBER)),
      day: Number(readField(item, FIELD.day, NUMBER)),
      leap,
    },
    iljin: readField(item, FIELD.iljin, GANJI),
    secha: readField(item, FIELD.secha, GANJI),
    wolgeon: readField(item, FIELD.wolgeon, leap ? GANJI_OR_EMPTY : GANJI),
  };
}

/** `YYYY-MM` 의 쉼표 목록을 달 차례로 편다. `YYYY-MM..YYYY-MM` 은 양 끝을 포함한 범위다. 틀린 꼴이면 null 이다. */
export function parseMonths(raw: string): string[] | null {
  const months = new Set<string>();
  for (const part of raw.split(",")) {
    const matched = /^(\d{4})-(0[1-9]|1[0-2])(?:\.\.(\d{4})-(0[1-9]|1[0-2]))?$/.exec(part);
    if (matched === null) return null;
    const from = Number(matched[1]) * 12 + Number(matched[2]) - 1;
    const to = matched[3] === undefined ? from : Number(matched[3]) * 12 + Number(matched[4]) - 1;
    if (from > to) return null;
    for (let at = from; at <= to; at += 1) {
      months.add(`${String(Math.floor(at / 12)).padStart(4, "0")}-${String((at % 12) + 1).padStart(2, "0")}`);
    }
  }
  return [...months].sort();
}

async function fetchDay(key: string, year: string, month: string, day: string): Promise<LunarDayRow> {
  const date = `${year}-${month}-${day}`;
  const url = `${ENDPOINT}?serviceKey=${encodeURIComponent(key)}&solYear=${year}&solMonth=${month}&solDay=${day}&_type=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${date}: HTTP ${response.status}`);
  const text = await response.text();
  try {
    return parseLunarDay(date, text);
  } catch (error) {
    throw new Error(`${date}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  const key = (process.env.KASI_SERVICE_KEY ?? "").trim();
  if (key === "") return { exitCode: 1, lines: ["환경 변수 KASI_SERVICE_KEY 가 비어 있다.", USAGE] };

  let values: { months?: string; out?: string };
  try {
    values = parseArgs({
      args: argv,
      options: { months: { type: "string" }, out: { type: "string" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  const months = parseMonths(values.months ?? "");
  if (months === null || !values.out) {
    return { exitCode: 1, lines: ["--months(YYYY-MM 목록 또는 범위)와 --out 이 필요하다.", USAGE] };
  }

  try {
    const rows: LunarDayRow[] = [];
    for (const yearMonth of months) {
      const [year = "", month = ""] = yearMonth.split("-");
      const dayCount = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
      for (let day = 1; day <= dayCount; day += 1) {
        rows.push(await fetchDay(key, year, month, String(day).padStart(2, "0")));
      }
    }
    writeFileSync(values.out, `[\n${rows.map((row) => `  ${JSON.stringify(row)}`).join(",\n")}\n]\n`);
    const source = { source: "kasi-lrsr-getLunCalInfo", fetchedAt: new Date().toISOString(), months };
    writeFileSync(`${values.out}.source.json`, `${JSON.stringify(source, null, 2)}\n`);
    return { exitCode: 0, lines: [`기준값을 썼다: ${values.out} (${months.length}달, ${rows.length}일)`] };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${scrub(error instanceof Error ? error.message : String(error), key)}`] };
  }
};

runAsEntry(import.meta.url, main);
