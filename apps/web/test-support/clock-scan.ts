// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// packages/ 아래 시험 밖 코드에서 시각을 읽는 곳을 찾는다(ADR-0026 6절).
// 대상은 .ts·.tsx 이고 *.test.* 파일과 __tests__·node_modules·dist·.next 디렉터리는 뺀다.
// 판정은 주석을 지운 사본에서 한다. 문자열 안의 `//` 는 주석으로 보지 않는다.
// 절입 시각 표와 한국 시계 이력 표(`DATA_TABLE_FILES`)의 일시 문자열 리터럴은 데이터라서 고정 기준 시각으로 세지 않는다.

import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";

export interface ClockRead {
  file: string;
  line: number;
  kind: "fixed_reference" | "new_date_no_arg" | "date_now";
}

const SKIPPED_DIRS = new Set(["__tests__", "node_modules", "dist", ".next"]);

const NEW_DATE_NO_ARG = /new\s+Date\(\s*\)/g;
const DATE_NOW = /\bDate\.now\(/g;
const FIXED_DATE_ARG = /new\s+Date\(\s*["'`]\d{4}-\d{2}-\d{2}/g;
const FIXED_ISO_LITERAL = /["'`]\d{4}-\d{2}-\d{2}T\d{2}:\d{2}[^"'`\n]*["'`]/g;
const FIXED_REFERENCE_NAME = /new\s+Date\(\s*[\w$.]*REFERENCE_NOW[\w$]*/g;

// 일시 글자가 기준 시각이 아니라 데이터인 파일이다. 경로는 훑는 뿌리(packages) 기준이고 `/` 로 적는다.
// 절입 시각 표는 ADR-0033 2.1·6절이 KASI 시각을 `YYYY-MM-DDTHH:mm` 글자로 두라고 정했다.
// 한국 시계 이력 표는 ADR-0080 이 표준시와 서머타임이 바뀐 시각을 같은 꼴의 글자로 두라고 정했다.
// 이 파일들에서는 일시 문자열 리터럴만 넘긴다. `new Date(문자열)`·인자 없는 `new Date()`·`Date.now()` 는 그대로 찾는다.
// 파일 이름 꼴(`*.generated.ts`)로 넘기지 않는다. 여기 적힌 경로만 넘긴다.
const DATA_TABLE_FILES = new Set(["engines/src/solar-term-table.generated.ts", "engines/src/time/korea-clock.ts"]);

/** 주석 글자를 공백으로 바꾼다. 줄바꿈은 남겨 줄 번호가 그대로다. */
function stripComments(source: string): string {
  let out = "";
  let i = 0;
  let quote: string | null = null;
  let lastCode = "";

  while (i < source.length) {
    const ch = source.charAt(i);
    const next = source.charAt(i + 1);

    if (quote) {
      out += ch;
      if (ch === "\\") {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote || (ch === "\n" && quote !== "`")) quote = null;
      i += 1;
      continue;
    }

    if (ch === "/" && next === "/") {
      while (i < source.length && source.charAt(i) !== "\n") {
        out += " ";
        i += 1;
      }
      continue;
    }

    if (ch === "/" && next === "*") {
      out += "  ";
      i += 2;
      while (i < source.length && !(source.charAt(i) === "*" && source.charAt(i + 1) === "/")) {
        out += source.charAt(i) === "\n" ? "\n" : " ";
        i += 1;
      }
      out += "  ";
      i += 2;
      continue;
    }

    if (ch === "/" && (lastCode === "" || "(,=:[!&|?{};".includes(lastCode))) {
      // 정규식 리터럴이다. 안의 따옴표와 `//` 가 문자열·주석 판정을 흔들지 않게 통째로 건너뛴다.
      out += ch;
      i += 1;
      let inClass = false;
      while (i < source.length && source.charAt(i) !== "\n") {
        const c = source.charAt(i);
        out += c;
        i += 1;
        if (c === "\\") {
          out += source.charAt(i);
          i += 1;
        } else if (c === "[") inClass = true;
        else if (c === "]") inClass = false;
        else if (c === "/" && !inClass) break;
      }
      lastCode = "/";
      continue;
    }

    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    if (!/\s/.test(ch)) lastCode = ch;
    out += ch;
    i += 1;
  }
  return out;
}

function lineOf(text: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index; i += 1) if (text.charAt(i) === "\n") line += 1;
  return line;
}

function collect(text: string, pattern: RegExp, kind: ClockRead["kind"], file: string, into: Map<string, ClockRead>) {
  for (const match of text.matchAll(pattern)) {
    const line = lineOf(text, match.index ?? 0);
    into.set(`${line}:${kind}`, { file, line, kind });
  }
}

async function sourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const found: string[] = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) found.push(...(await sourceFiles(path)));
    } else if (/\.tsx?$/.test(entry.name) && !/\.test\.[^/]+$/.test(entry.name)) {
      found.push(path);
    }
  }
  return found;
}

export async function findClockReads(rootDir: string): Promise<ClockRead[]> {
  const reads: ClockRead[] = [];
  for (const path of await sourceFiles(rootDir)) {
    const file = relative(rootDir, path);
    const text = stripComments(await readFile(path, "utf8"));
    const perFile = new Map<string, ClockRead>();
    collect(text, FIXED_DATE_ARG, "fixed_reference", file, perFile);
    if (!DATA_TABLE_FILES.has(file.split(sep).join("/"))) collect(text, FIXED_ISO_LITERAL, "fixed_reference", file, perFile);
    collect(text, FIXED_REFERENCE_NAME, "fixed_reference", file, perFile);
    collect(text, NEW_DATE_NO_ARG, "new_date_no_arg", file, perFile);
    collect(text, DATE_NOW, "date_now", file, perFile);
    reads.push(...[...perFile.values()].sort((a, b) => a.line - b.line || a.kind.localeCompare(b.kind)));
  }
  return reads;
}
