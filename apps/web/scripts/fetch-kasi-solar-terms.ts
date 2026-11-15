/**
 * 한국천문연구원(KASI) 24절기 정보에서 사주가 쓰는 12 절의 절입 시각을 모아 절기 표 파일을 다시 쓴다(ADR-0033 6절).
 * 사람이 한 번 돌린다. CI 와 시험은 부르지 않는다.
 *
 * 사용법: `KASI_SERVICE_KEY=<인증키> node apps/web/scripts/fetch-kasi-solar-terms.ts --from <해> --to <해> --out <표 파일 경로>`
 * 종료 코드: 0 성공, 1 인증키 없음·인자 오류·응답 오류, 2 범위 안 모든 해가 `missingYears`.
 * 인증키는 환경 변수로만 읽고 출력·로그·오류 메시지에 싣지 않는다.
 *
 * 끝점과 응답 칸 이름은 `~/.ai-config/references/infra/kr-public-data-api.md` 2절과 같은 서비스(`SpcdeInfoService`)의
 * `get24DivisionsInfo` 로 가정한 값이다. 첫 실제 실행에서 어긋나면 아래 상수만 고친다.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";

const USAGE =
  "사용법: KASI_SERVICE_KEY=<인증키> node apps/web/scripts/fetch-kasi-solar-terms.ts --from <해> --to <해> --out <표 파일 경로>";

const ENDPOINT = "https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/get24DivisionsInfo";
/** 응답 칸 이름. 가정이다. `locdate` 는 YYYYMMDD, `kst` 는 시분(`1827` 또는 `18:27`)이다. */
const FIELD = { name: "dateName", date: "locdate", time: "kst" } as const;

/** 12 절의 한글 이름과 표의 절 id. 배열 순서가 한 해 안의 절 순서(입춘 → 소한)다. */
const JIE_TERMS = [
  ["입춘", "ipchun"],
  ["경칩", "gyeongchip"],
  ["청명", "cheongmyeong"],
  ["입하", "ipha"],
  ["망종", "mangjong"],
  ["소서", "soseo"],
  ["입추", "ipchu"],
  ["백로", "baengno"],
  ["한로", "hallo"],
  ["입동", "ipdong"],
  ["대설", "daeseol"],
  ["소한", "sohan"],
] as const;

/** 표 파일에서 값 정의가 시작하는 줄. 그 앞(타입 정의와 머리 주석)은 그대로 둔다. */
const TABLE_MARKER = "export const SOLAR_TERM_TABLE";

interface Entry {
  year: number;
  term: string;
  kst: string;
}

/** 오류 글에 주소째 실릴 수 있는 `serviceKey=` 값을 가린다. */
function scrub(text: string, key: string): string {
  const masked = text.replace(/serviceKey=[^&\s"']*/gi, "serviceKey=***");
  return key === "" ? masked : masked.split(key).join("***");
}

function asArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  return value === undefined || value === null || value === "" ? [] : [value];
}

function field(item: unknown, name: string): string {
  if (typeof item !== "object" || item === null) return "";
  const value = (item as Record<string, unknown>)[name];
  return value === undefined || value === null ? "" : String(value).trim();
}

/** 응답 한 달치에서 12 절에 드는 항목을 `YYYY-MM-DDTHH:mm` 으로 옮긴다. 시각 칸이 없으면 그 항목은 건너뛴다. */
function termsOfMonth(body: unknown): { term: string; kst: string }[] {
  const response = (body as { response?: { header?: { resultCode?: unknown; resultMsg?: unknown }; body?: { items?: { item?: unknown } | "" } } })
    .response;
  const code = String(response?.header?.resultCode ?? "");
  if (code !== "00") throw new Error(`응답 코드 ${code === "" ? "없음" : code}: ${String(response?.header?.resultMsg ?? "")}`);
  const items = response?.body?.items;
  const found: { term: string; kst: string }[] = [];
  for (const item of asArray(items === "" || items === undefined ? [] : items.item)) {
    const jie = JIE_TERMS.find(([name]) => name === field(item, FIELD.name));
    const date = /^(\d{4})(\d{2})(\d{2})$/.exec(field(item, FIELD.date));
    const time = /^(\d{2}):?(\d{2})$/.exec(field(item, FIELD.time));
    if (jie === undefined || date === null || time === null) continue;
    found.push({ term: jie[1], kst: `${date[1]}-${date[2]}-${date[3]}T${time[1]}:${time[2]}` });
  }
  return found;
}

async function fetchMonth(key: string, year: number, month: number): Promise<unknown> {
  const url = `${ENDPOINT}?serviceKey=${encodeURIComponent(key)}&solYear=${year}&solMonth=${String(month).padStart(2, "0")}&_type=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

/**
 * 한 해의 12 절. 입춘~대설은 그해 2~12월 응답에서, 소한은 다음 해 1월 응답에서 고른다.
 * 12 절이 모두 시각과 함께 나오지 않으면 그 해는 비었다고 보고 null 을 낸다.
 */
async function entriesOfYear(key: string, year: number): Promise<Entry[] | null> {
  const months = [...Array.from({ length: 11 }, (_, i) => ({ y: year, m: i + 2 })), { y: year + 1, m: 1 }];
  const entries: Entry[] = [];
  for (const { y, m } of months) {
    for (const found of termsOfMonth(await fetchMonth(key, y, m))) {
      // 소한은 다음 해 1월에 들지만 표에서는 그 해의 절로 적는다(`termJdn(year, 11)` 과 같은 규약).
      const isSohan = found.term === "sohan";
      if (isSohan === (m === 1)) entries.push({ year, term: found.term, kst: found.kst });
    }
  }
  const order = JIE_TERMS.map(([, id]) => id as string);
  const unique = order.map((id) => entries.find((entry) => entry.term === id));
  return unique.every((entry) => entry !== undefined) ? (unique as Entry[]) : null;
}

function tableSource(prefix: string, input: { fromYear: number; toYear: number; missingYears: number[]; entries: Entry[] }): string {
  const lines = input.entries.map((e) => `    { year: ${e.year}, term: ${JSON.stringify(e.term)}, kst: ${JSON.stringify(e.kst)} },`);
  return [
    prefix.trimEnd(),
    "",
    `${TABLE_MARKER}: SolarTermTable = {`,
    '  source: "kasi-special-day-24divisions",',
    `  fetchedAt: ${JSON.stringify(new Date().toISOString())},`,
    `  fromYear: ${input.fromYear},`,
    `  toYear: ${input.toYear},`,
    `  missingYears: ${JSON.stringify(input.missingYears)},`,
    "  entries: [",
    ...lines,
    "  ],",
    "};",
    "",
  ].join("\n");
}

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  const key = process.env.KASI_SERVICE_KEY ?? "";
  if (key.trim() === "") return { exitCode: 1, lines: ["환경 변수 KASI_SERVICE_KEY 가 비어 있다.", USAGE] };

  let values: { from?: string; to?: string; out?: string };
  try {
    values = parseArgs({
      args: argv,
      options: { from: { type: "string" }, to: { type: "string" }, out: { type: "string" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  const fromYear = Number(values.from);
  const toYear = Number(values.to);
  if (values.out === undefined || !Number.isInteger(fromYear) || !Number.isInteger(toYear) || fromYear > toYear) {
    return { exitCode: 1, lines: ["--from, --to(정수, from <= to), --out 이 필요하다.", USAGE] };
  }

  try {
    const prefixSource = readFileSync(values.out, "utf8");
    const at = prefixSource.indexOf(TABLE_MARKER);
    if (at < 0) return { exitCode: 1, lines: [`표 파일에서 ${TABLE_MARKER} 줄을 찾지 못했다: ${values.out}`] };

    const entries: Entry[] = [];
    const missingYears: number[] = [];
    for (let year = fromYear; year <= toYear; year += 1) {
      const found = await entriesOfYear(key, year);
      if (found === null) missingYears.push(year);
      else entries.push(...found);
    }
    const total = toYear - fromYear + 1;
    if (missingYears.length === total) {
      return { exitCode: 2, lines: [`범위 ${fromYear}~${toYear} 의 모든 해에 절입 시각이 없다. 표를 쓰지 않았다.`] };
    }
    writeFileSync(values.out, tableSource(prefixSource.slice(0, at), { fromYear, toYear, missingYears, entries }));
    return {
      exitCode: 0,
      lines: [`표를 썼다: ${values.out} (${fromYear}~${toYear}, 절입 ${entries.length}개, 빈 해 ${missingYears.length}개)`],
    };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${scrub(error instanceof Error ? error.message : String(error), key)}`] };
  }
};

runAsEntry(import.meta.url, main);
