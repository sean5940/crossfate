/**
 * 쪽지 기록을 서버의 저장 파일에 직접 넣고 읽는다.
 *
 * `next start` 에는 D1 바인딩이 없어 서버가 파일 저장소를 쓴다. 그래서 브라우저 시험의 「시험용 D1」 자리를
 * `<dataDir>/omikuji-draws.json` 이 맡는다(앞 에픽 인수 시험과 같은 방식).
 * 저장소의 발급 함수가 새 칸을 남기는지는 시험할 대상이라 넣는 데 쓰지 않는다.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

import { OMIKUJI_SLIP_POOL_KO } from "@/content/omikuji/slips.ko";
import { OMIKUJI_SLIP_POOL_KO_V2 } from "@/content/omikuji/slips-v2.ko";

import { kstDaysAgo } from "../../epic-20261220/support/kit";

import { GRADES, ITEMS_V1, ITEMS_V2, lineNoOf, type Grade } from "./expected";

export interface SlipRow {
  drawId: string;
  requestKey: string;
  drawToken: string;
  kstDay: string;
  drawIndex: number;
  grade: Grade;
  stickNo: number;
  poemNo: number;
  artNo: number;
  itemLines: number[];
  issuedAt: string;
  copyEdition?: number;
  extraItemLines?: number[];
}

interface DrawFile {
  draws: Record<string, unknown>[];
  shares: Record<string, unknown>[];
  slips: SlipRow[];
}

function fileOf(dataDir: string): string {
  return path.join(dataDir, "omikuji-draws.json");
}

export function readDrawFile(dataDir: string): DrawFile {
  const file = fileOf(dataDir);
  const saved = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Partial<DrawFile>) : {};
  return { ...saved, draws: saved.draws ?? [], shares: saved.shares ?? [], slips: saved.slips ?? [] };
}

/** 이미 있는 기록을 남기고 쪽지 행을 더한다. 서버가 쓰다 만 파일을 읽지 않게 이름 바꾸기로 끝낸다. */
export function insertSlips(dataDir: string, rows: readonly SlipRow[]): void {
  mkdirSync(dataDir, { recursive: true });
  const file = fileOf(dataDir);
  const saved = readDrawFile(dataDir);
  const temp = `${file}.${crypto.randomUUID()}.seed`;
  writeFileSync(temp, JSON.stringify({ ...saved, slips: [...saved.slips, ...rows] }, null, 2), "utf8");
  renameSync(temp, file);
}

/**
 * 등급마다 다른 막대 번호다. 한 자리·두 자리·세 자리 경계(1·9·10·99·100)를 담는다.
 * 이벤트를 보는 대길·길흉상반·대흉에는 회차 값과 겹치지 않는 두 자리 번호를 준다.
 */
const STICKS = [37, 1, 9, 10, 99, 100, 23, 48, 56, 72] as const;

/**
 * 열 등급의 기록 한 벌이다. 등급마다 날이 다르고 줄 번호는 1~3 안에서 자리마다 다르게 고정한다.
 * 1판 행에는 새 두 칸을 아예 적지 않는다.
 */
export function slipRows(edition: 1 | 2, token: string): SlipRow[] {
  return GRADES.map(({ grade }, i) => {
    const kstDay = kstDaysAgo(i + 1);
    const row: SlipRow = {
      drawId: crypto.randomUUID(),
      requestKey: crypto.randomUUID(),
      drawToken: token,
      kstDay,
      drawIndex: 1,
      grade,
      stickNo: STICKS[i] ?? 1,
      poemNo: (i % 3) + 1,
      artNo: 1,
      itemLines: ITEMS_V1.map((_, at) => ((i + at) % 3) + 1),
      issuedAt: `${kstDay}T03:00:00.000Z`,
    };
    return edition === 2 ? { ...row, copyEdition: 2, extraItemLines: [((i + 1) % 3) + 1, ((i + 2) % 3) + 1] } : row;
  });
}

/** 풀에 없는 번호면 화면에 나올 수 없는 글을 돌려줘 비교가 실패하게 한다. */
function orMissing(value: string | undefined, where: string): string {
  return value === undefined || value === "" ? `(문구 없음: ${where})` : value;
}

/** 줄 번호로 2판 칸에서 꺼낸 문구 열 줄이다. 화면 차례다. */
export function linesV2(row: Pick<SlipRow, "grade" | "itemLines" | "extraItemLines">): string[] {
  return ITEMS_V2.map(({ item }) => {
    const no = lineNoOf(item, row.itemLines, row.extraItemLines ?? []);
    return orMissing(OMIKUJI_SLIP_POOL_KO_V2.lines[row.grade][item][no - 1], `2판 ${row.grade}.${item} ${no}번`);
  });
}

/** 줄 번호로 1판 칸에서 꺼낸 문구 여덟 줄이다. */
export function linesV1(row: Pick<SlipRow, "grade" | "itemLines">): string[] {
  return ITEMS_V1.map(({ item }, at) => {
    const no = row.itemLines[at] ?? 0;
    return orMissing(OMIKUJI_SLIP_POOL_KO.lines[row.grade][item][no - 1], `1판 ${row.grade}.${item} ${no}번`);
  });
}

/** 기록의 시조 번호로 그 판에서 꺼낸 세 줄이다. */
export function poemOf(edition: 1 | 2, grade: Grade, poemNo: number): string[] {
  const pool = edition === 2 ? OMIKUJI_SLIP_POOL_KO_V2.poems : OMIKUJI_SLIP_POOL_KO.poems;
  const poem = pool[grade].find((entry) => entry.no === poemNo);
  const where = `${edition}판 ${grade} 시조 ${poemNo}번`;
  return [orMissing(poem?.chojang, where), orMissing(poem?.jungjang, where), orMissing(poem?.jongjang, where)];
}
