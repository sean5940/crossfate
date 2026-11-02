/**
 * 영어 운영 확인 CLI다. 영어 공개 페이지와 결제 진입 경로를 받아 상태·`<html lang>`·제목·결제 진입 개수를 확인한다.
 * 출력은 ops-log.md 「영어 확인」 표 줄 꼴이고 해당 없는 칸은 `-` 다.
 *
 * 운영자가 `node apps/web/scripts/ops/seo-english-smoke.ts` 로 직접 돌린다(tsx 없음).
 * 상대 import 에 `.ts` 를 붙이고 `@/` 별칭을 쓰지 않는다. 지워도 남는 문법만 쓴다.
 * 등록표·문구 모듈은 `@/` 별칭을 쓰는 계보라 정적으로 import 하면 `--help` 도 죽는다. 쓰는 함수 안에서 동적으로 가져온다.
 * 시험이 englishSmokeTargets 를 import 해도 종료 코드가 바뀌지 않게 직접 실행할 때만 main 을 돈다.
 */

import { register } from "node:module";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import type { EnglishCheckRow } from "../../server/seo-ops/records.ts";

const USAGE = "사용: node apps/web/scripts/ops/seo-english-smoke.ts --origin <주소> [--result-path <경로>]";

interface SmokeTarget {
  check: EnglishCheckRow["check"];
  path: string;
  expectedHeading: string | null;
}

const today = (): string => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
const errorText = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** 영어 공개 페이지(약관 제외)와 결제 진입 경로다. 결과 경로를 주면 그 경로를 결제 진입 확인에 한 줄 더한다. */
export async function englishSmokeTargets(resultPath?: string): Promise<readonly SmokeTarget[]> {
  const { listPublicPages } = await import("../../server/seo/public-pages.ts");
  const { publicPageHeading } = await import("../../server/seo/page-seo.ts");
  const { birthInputPath } = await import("../../server/guides/guide-routing.ts");
  const { getGuideArticles } = await import("../../server/guides/guide-source.ts");

  const englishArticles = getGuideArticles().filter((a) => a.lang === "en");
  const targets: SmokeTarget[] = [];
  for (const page of listPublicPages({ ENABLED_LOCALES: "ko,en" })) {
    const path = page.paths.get("en");
    if (path === undefined || page.kind === "legal") continue;
    let expectedHeading: string | null;
    if (page.kind === "guide") expectedHeading = englishArticles.find((a) => a.slug === page.slug)?.title ?? null;
    else if (page.kind === "guide_index") expectedHeading = "Guides";
    else expectedHeading = publicPageHeading(page, "en");
    targets.push({ check: "page", path, expectedHeading });
  }
  // 등록표는 색인 표지가 꺼지면 해설 글을 빼지만 이 확인은 표지를 켠 배포 뒤에 돈다. 그래서 영어 글 목록과 글을 글 출처에서 직접 더한다.
  const { publicPath } = await import("../../i18n/public-path.ts");
  const seen = new Set(targets.map((t) => t.path));
  const guideTargets: SmokeTarget[] = [];
  if (englishArticles.length > 0) guideTargets.push({ check: "page", path: publicPath("en", "/guides"), expectedHeading: "Guides" });
  for (const a of englishArticles) guideTargets.push({ check: "page", path: publicPath("en", `/guides/${a.slug}`), expectedHeading: a.title });
  for (const t of guideTargets) if (!seen.has(t.path)) targets.push(t);
  targets.push({ check: "paid_entry", path: "/en", expectedHeading: null });
  targets.push({ check: "paid_entry", path: birthInputPath("en"), expectedHeading: null });
  if (resultPath !== undefined) targets.push({ check: "paid_entry", path: resultPath, expectedHeading: null });
  return targets;
}

export async function main(argv: string[]): Promise<OpsResult> {
  let values;
  try {
    values = parseArgs({
      args: argv,
      options: { origin: { type: "string" }, "result-path": { type: "string" }, help: { type: "boolean" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${errorText(error)}`, USAGE] };
  }
  if (values.help) return { exitCode: 0, lines: [USAGE] };
  if (values.origin === undefined) return { exitCode: 1, lines: ["--origin 이 필요하다.", USAGE] };

  try {
    // jsdom 은 타입 선언이 없어 문자열 변수로 가져오고 쓰는 모양만 적는다.
    const jsdomName: string = "jsdom";
    const { JSDOM } = (await import(jsdomName)) as { JSDOM: new (html: string) => { window: { document: Document } } };
    const { countPaidEntryPoints } = await import("../../server/paid-sale/paid-entry.ts");
    const origin = values.origin.replace(/\/$/, "");
    const checkedOn = today();
    const lines = [
      "| check | url | status | html_lang | heading_matched | paid_entry_count | by | checked_on |",
      "|---|---|---|---|---|---|---|---|",
    ];
    let failed = false;

    for (const target of await englishSmokeTargets(values["result-path"])) {
      const url = origin + target.path;
      let status = "-";
      let htmlLang = "-";
      let headingMatched = "-";
      let paidEntryCount = "-";
      try {
        const response = await fetch(url);
        status = String(response.status);
        const document = new JSDOM(await response.text()).window.document;
        htmlLang = document.documentElement.lang || "-";
        const count = countPaidEntryPoints(document);
        paidEntryCount = String(count);
        const heading = document.querySelector("h1")?.textContent?.trim() ?? null;
        const headingOk = target.expectedHeading === null || heading === target.expectedHeading;
        if (target.expectedHeading !== null) headingMatched = headingOk ? "예" : "아니오";
        if (response.status !== 200 || htmlLang !== "en" || !headingOk || count !== 0) failed = true;
      } catch (error) {
        failed = true;
        lines.push(`# ${url} 요청 실패: ${errorText(error)}`);
      }
      lines.push(`| ${target.check} | ${url} | ${status} | ${htmlLang} | ${headingMatched} | ${paidEntryCount} | script | ${checkedOn} |`);
    }
    return { exitCode: failed ? 1 : 0, lines };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${errorText(error)}`] };
  }
}

// 직접 실행할 때만 별칭 해석 hook 을 건다. 동적으로 가져오는 등록표·문구 모듈이 `@/` 별칭을 쓴다(alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./alias-hook.mjs", import.meta.url));
  return main(argv);
});
