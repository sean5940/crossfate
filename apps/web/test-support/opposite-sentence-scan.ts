// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 대조표가 뜻이 반대라고 적은 문장의 옛 글이 문구 파일에 남았는지 찾는다(ADR-0033 6절).
// 문장을 고친 뒤에는 옛 글이 한 곳도 남지 않아야 한다.
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

import { JUDGMENT_AUDIT, oppositeSentences } from "@crossfate/narrate";
import type { JudgmentAuditRow, NarrateLocale } from "@crossfate/narrate";

export interface OppositeHit {
  /** `rootDir` 기준 경로. 구분자는 `/` 다. */
  file: string;
  /** 1부터 센다. */
  line: number;
  system: string;
  value: string;
  locale: NarrateLocale;
  text: string;
}

const SEARCH_ROOTS = ["packages/narrate", "apps/web"];
const TEXT_EXTENSIONS = [".ts", ".tsx", ".json"];
// 시험·대조표·시험 자료·빌드 결과는 옛 글을 일부러 담고 있어 뺀다.
const SKIPPED_DIRS = new Set([
  "node_modules",
  ".next",
  ".open-next",
  ".data",
  ".worktrees",
  "__tests__",
  "__fixtures__",
  "audit",
  "test-support",
]);

function phraseFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return SKIPPED_DIRS.has(entry.name) ? [] : phraseFiles(path);
    const isText = TEXT_EXTENSIONS.some((ext) => entry.name.endsWith(ext));
    return isText && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

/**
 * 뜻이 반대인 문장의 `before` 글이 든 파일 줄을 모두 낸다. JSON 문자열 안에서는 따옴표가 `\"` 로 적히므로 그 꼴도 찾는다.
 * `audit` 은 시험이 합성 표를 넘기는 자리다.
 */
export function findOppositeSentences(
  rootDir: string,
  audit: readonly JudgmentAuditRow[] = JUDGMENT_AUDIT,
): Promise<readonly OppositeHit[]> {
  const targets = oppositeSentences(audit);
  const hits: OppositeHit[] = [];
  if (targets.length === 0) return Promise.resolve(hits);

  for (const searchRoot of SEARCH_ROOTS) {
    let files: string[];
    try {
      files = phraseFiles(join(rootDir, searchRoot));
    } catch {
      continue;
    }
    for (const file of files) {
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((text, index) => {
        for (const { system, value, sentence } of targets) {
          const escaped = JSON.stringify(sentence.before).slice(1, -1);
          if (!text.includes(sentence.before) && !text.includes(escaped)) continue;
          hits.push({
            file: relative(rootDir, file).split("\\").join("/"),
            line: index + 1,
            system,
            value,
            locale: sentence.locale,
            text: sentence.before,
          });
        }
      });
    }
  }
  return Promise.resolve(hits);
}
