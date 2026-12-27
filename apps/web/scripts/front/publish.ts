/**
 * 뜬 저장본으로 켜진 앞단 판의 재료를 만들고 뒤의 화면과 견준다.
 *
 *   pnpm front:version build   --capture <capture.json> --origin <뒤의 주소> --out <폴더> [--env preview --host <앞단 호스트>]
 *   pnpm front:version compare --dir <폴더> --origin <주소> [--drop]   저장본과 언어 이동이 뒤와 같은지 본다. --drop 은 다른 쪽을 표에서 뺀다
 *   pnpm front:version key     --dir <폴더> --origin <주소>            뒤의 열쇠가 표의 것과 아직 같은지 본다
 *   pnpm front:version served  --dir <폴더> --origin <주소> [--steps guides,tools]  앞단이 저장본을 그대로 내는지 본다. --steps 는 routes.json 에서 붙인 단계다
 *
 * 여기서는 아무것도 올리지 않는다. 요청은 읽기뿐이고 `x-crossfate-smoke` 를 단다.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { routeMatches } from "../../front/routes.ts";
import { partAt, snapshotAssetPath, type FrontTable } from "../../front/table.ts";
import { decideEntry, withLocaleOutcome } from "../../lib/geo/entry-gate.ts";
import { runAsEntry, type OpsResult } from "../ops/ops-cli.ts";
import { withReleaseDefaults } from "../release/build-env.mjs";
import type { Capture } from "./capture.ts";
import { buildTable, digest, keptHeaders, SNAPSHOT_USER_AGENT } from "./snapshot.ts";

const WEB_DIR = fileURLToPath(new URL("../../", import.meta.url));
const FRONT_DIR = `${WEB_DIR}front/`;
const CONCURRENCY = 4;
/** 하루도 남지 않은 저장본은 켜지 않는다. */
const MIN_LEFT_MS = 86_400_000;

export type Ask = (url: string, headers: Record<string, string>) => Promise<Response>;
const ask: Ask = (url, headers) => fetch(url, { headers, redirect: "manual", signal: AbortSignal.timeout(40_000) });

export async function readSnapKey(origin: string, get: Ask = ask): Promise<{ build: string; key: string }> {
  const response = await get(`${origin}/api/snap-key`, { "x-crossfate-smoke": "1" });
  const body = (await response.json().catch(() => null)) as { build?: unknown; key?: unknown } | null;
  if (response.status !== 200 || typeof body?.build !== "string" || typeof body.key !== "string") {
    throw new Error(`뒤의 열쇠를 읽지 못했다: 상태 ${response.status}`);
  }
  return { build: body.build, key: body.key };
}

/** 뒤와 빌드가 다르거나 곧 끝나는 저장본이면 던진다. */
export function assertFresh(capture: Pick<Capture, "build" | "expiresAt">, live: { build: string }, nowMs: number): void {
  if (capture.build !== live.build) throw new Error(`저장본의 빌드 ${capture.build} 가 뒤의 빌드 ${live.build} 와 다르다`);
  if (capture.expiresAt - nowMs < MIN_LEFT_MS) throw new Error("저장본이 하루 안에 끝난다. 다시 뜬다");
}

export interface CompareResult {
  same: string[];
  different: Record<string, string>;
  /** 오늘 낼 저장본이 없는 쪽이다. */
  absent: string[];
}

export function firstDifference(a: string, b: string): string {
  let at = 0;
  while (at < a.length && a[at] === b[at]) at += 1;
  const near = (text: string) => JSON.stringify(text.slice(Math.max(0, at - 30), at + 50));
  return `${at}번째 글자, 저장본 ${near(a)}, 받은 글 ${near(b)}`;
}

/** 오늘 낼 저장본을 모두 불러 글과 머리글이 같은지 본다. `served` 면 앞단이 냈는지도 본다. */
export async function comparePages(options: {
  table: FrontTable;
  readFile(file: string): string;
  origin: string;
  served: boolean;
  nowMs: number;
  get?: Ask;
}): Promise<CompareResult> {
  const { table, origin, served, nowMs, get = ask } = options;
  const result: CompareResult = { same: [], different: {}, absent: [] };
  const queue = Object.keys(table.pages);
  const headers: Record<string, string> = { "x-crossfate-smoke": "1", "user-agent": SNAPSHOT_USER_AGENT };
  if (!served) headers["x-crossfate-live"] = "1";

  const problemOf = async (path: string, file: string, expected: FrontTable["headers"][number], more: Record<string, string> = {}): Promise<string | null> => {
    const response = await get(`${origin}${path}`, { ...headers, ...more });
    const body = await response.text();
    if (response.status !== 200) return `상태 ${response.status}`;
    const front = response.headers.get("x-crossfate-front");
    if (served && front !== "hit") return `앞단이 내지 않음: ${front ?? "표지 없음"}`;
    if (digest(body) !== file) return `글이 다름: ${firstDifference(options.readFile(file), body)}`;
    const got = new Map(keptHeaders([...response.headers]));
    for (const [name, value] of expected) {
      const other = got.get(name) ?? "";
      // Cloudflare 는 `vary` 에 압축을 더한다. 우리가 낸 값이 모두 들어 있으면 같은 것으로 본다.
      const same = name === "vary" ? value.split(", ").every((part) => other.includes(part)) : other === value;
      if (!same) return `머리글 ${name} 이 다름`;
    }
    return null;
  };

  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
        const part = partAt(table.pages[path]!, nowMs);
        if (part === null) {
          result.absent.push(path);
          continue;
        }
        const expected = table.headers[part.headers]!;
        const look = async () => {
          const first = await problemOf(path, part.file, expected);
          if (first !== null || !served || part.styled === null) return first;
          // 브라우저로 온 사람은 모양을 넣은 사본을 받는다.
          const second = await problemOf(path, part.styled, expected, { "sec-fetch-dest": "document" });
          return second === null ? null : `모양을 넣은 사본: ${second}`;
        };
        const problem = await look().catch((error: unknown) => `부르지 못함: ${error instanceof Error ? error.message : String(error)}`);
        if (problem === null) result.same.push(path);
        else result.different[path] = problem;
      }
    }),
  );
  result.same.sort();
  return result;
}

const MOVE_LANGUAGES = ["ko", "en", "ja", "zh-TW", "th", "vi"] as const;
/** 언어를 주소에 적지 않은 쪽만 손님의 언어로 옮긴다. */
const MOVE_PATHS = ["/", "/guides"] as const;
/** 로봇은 언어로 옮기지 않으므로 보통 브라우저 이름을 쓴다. */
const BROWSER_AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

const entryAnswer = (response: Response, base: string) => {
  const location = response.headers.get("location");
  return [
    `상태 ${response.status}`,
    `이동 ${location === null ? "없음" : new URL(location, base).href}`,
    `쿠키 ${response.headers.getSetCookie().find((line) => line.startsWith("cf_locale=")) ?? "없음"}`,
  ].join(", ");
};

/**
 * 표의 스위치로 정한 언어 이동이 뒤와 같은지 본다. 다른 것만 돌려준다.
 * 스위치는 빌드 값에서 오므로 운영 비밀값만 바꿔 한 언어를 닫아 둔 것을 열쇠나 저장본 글로는 알 수 없다.
 */
export async function compareMoves(table: FrontTable, origin: string, get: Ask = ask): Promise<Record<string, string>> {
  const live = { "x-crossfate-smoke": "1", "x-crossfate-live": "1", "user-agent": BROWSER_AGENT };
  const probe = await get(`${origin}/api/front-probe`, live);
  const { country } = (await probe.json()) as { country: string | null };
  const different: Record<string, string> = {};
  for (const path of MOVE_PATHS) {
    for (const language of MOVE_LANGUAGES) {
      const url = `${origin}${path}`;
      const headers = { ...live, "accept-language": language };
      const response = await get(url, headers);
      await response.body?.cancel();
      const decision = decideEntry(new Request(url, { headers }), country ?? undefined, table.switches);
      const expected = decision.kind === "respond" ? decision.response : withLocaleOutcome(new Response(null), decision);
      const [ours, theirs] = [entryAnswer(expected, url), entryAnswer(response, url)];
      if (ours !== theirs) different[`${path} (${language})`] = `앞단 ${ours} / 뒤 ${theirs}`;
    }
  }
  return different;
}

/** 켜진 판의 설정이다. 저장소의 꺼진 판 설정에서 이름과 바인딩을 그대로 가져온다. */
export function frontConfig(base: Record<string, unknown>, env: "production" | "preview"): Record<string, unknown> {
  const { env: envs, ...top } = base as { env: Record<string, Record<string, unknown>> } & Record<string, unknown>;
  delete top.$schema;
  return {
    ...top,
    ...(env === "preview" ? envs.preview : {}),
    main: "entry.ts",
    // 정적 파일이 Worker 보다 먼저 답하지 않게 한다. `/_snap/` 은 앞단만 읽는다.
    assets: { directory: "assets", binding: "ASSETS", run_worker_first: true, html_handling: "none", not_found_handling: "none" },
  };
}

export function readFrontConfig(): Record<string, unknown> {
  const text = readFileSync(`${FRONT_DIR}wrangler.jsonc`, "utf8");
  return JSON.parse(text.split("\n").filter((line) => !/^\s*\/\//.test(line)).join("\n")) as Record<string, unknown>;
}

export function writeFrontVersion(out: string, table: FrontTable, files: ReadonlyMap<string, string>, env: "production" | "preview"): void {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(`${out}/assets/_snap`, { recursive: true });
  for (const [name, text] of files) writeFileSync(`${out}/assets${snapshotAssetPath(name)}`, text);
  writeFileSync(`${out}/table.json`, JSON.stringify(table));
  const front = JSON.stringify(relative(resolve(out), `${FRONT_DIR}front.ts`));
  writeFileSync(`${out}/entry.ts`, `import { createFront } from ${front};\nimport table from "./table.json";\n\nexport default createFront(table as never);\n`);
  writeFileSync(`${out}/wrangler.json`, `${JSON.stringify(frontConfig(readFrontConfig(), env), null, 2)}\n`);
}

function readFrontVersion(dir: string): { table: FrontTable; readFile(file: string): string } {
  return {
    table: JSON.parse(readFileSync(`${dir}/table.json`, "utf8")) as FrontTable,
    readFile: (file) => readFileSync(`${dir}/assets${snapshotAssetPath(file)}`, "utf8"),
  };
}

/** 존에 붙인 길에 걸리는 쪽만 남긴다. 붙이지 않은 길은 앞단을 지나지 않아 확인할 수 없다. */
export function onlySteps(table: FrontTable, steps: readonly string[]): FrontTable {
  const { steps: known } = JSON.parse(readFileSync(`${FRONT_DIR}routes.json`, "utf8")) as { steps: { step: string; patterns: string[] }[] };
  const patterns = known.filter(({ step }) => steps.includes(step)).flatMap((step) => step.patterns);
  const pages = Object.entries(table.pages).filter(([path]) => patterns.some((pattern) => routeMatches(pattern, path)));
  return { ...table, pages: Object.fromEntries(pages) };
}

const USAGE = "사용: pnpm front:version <build|compare|key|served> (머리 주석을 본다)";

export async function main(argv: string[]): Promise<OpsResult> {
  const { positionals, values } = parseArgs({
    args: argv,
    strict: true,
    allowPositionals: true,
    options: {
      capture: { type: "string" },
      origin: { type: "string" },
      out: { type: "string" },
      dir: { type: "string" },
      steps: { type: "string", default: "" },
      env: { type: "string", default: "production" },
      host: { type: "string", default: "crossfate.app" },
      drop: { type: "boolean", default: false },
    },
  });
  const [command] = positionals;
  if (!values.origin) return { exitCode: 2, lines: ["--origin 이 필요하다", USAGE] };
  const origin = new URL(values.origin).origin;
  try {
    if (command === "build" && values.capture && values.out && (values.env === "production" || values.env === "preview")) {
      const captured = JSON.parse(readFileSync(values.capture, "utf8")) as Capture;
      const live = await readSnapKey(origin);
      assertFresh(captured, live, Date.now());
      const env = withReleaseDefaults(process.env);
      const switches = Object.fromEntries(
        ["ENABLED_LOCALES", "GLOBAL_LAUNCH", "GLOBAL_SALES"].flatMap((name) => (env[name] ? [[name, env[name]]] : [])),
      );
      const { table, files } = buildTable(captured.pages, { ...live, expiresAt: captured.expiresAt, hosts: [values.host], switches }, (href) => captured.css[href] ?? null);
      writeFrontVersion(values.out, table, files, values.env);
      const bytes = [...files.values()].reduce((sum, text) => sum + Buffer.byteLength(text), 0);
      return { exitCode: 0, lines: [`쪽 ${captured.pages.length}, 파일 ${files.size}, ${(bytes / 1e6).toFixed(1)}MB, 끝 ${new Date(table.expiresAt).toISOString()}`] };
    }
    if (command === "key" && values.dir) {
      const { table } = readFrontVersion(values.dir);
      const live = await readSnapKey(origin);
      const same = live.build === table.build && live.key === table.key;
      return { exitCode: same ? 0 : 1, lines: [same ? "열쇠가 같다" : `뒤의 열쇠가 달라졌다. 빌드 ${table.build} 에서 ${live.build}`] };
    }
    if ((command === "compare" || command === "served") && values.dir) {
      const { table, readFile } = readFrontVersion(values.dir);
      const served = command === "served";
      const wanted = served && values.steps !== "" ? onlySteps(table, values.steps.split(",")) : table;
      const moves = served ? {} : await compareMoves(table, origin);
      if (Object.keys(moves).length > 0) {
        // 저장본 쪽을 빼는 것으로 고칠 수 없는 어긋남이라 `--drop` 이 있어도 실패다.
        return { exitCode: 1, lines: ["언어 이동이 뒤와 다르다. 표의 스위치와 운영 값을 맞춘다", ...Object.entries(moves).map(([at, why]) => `${at}: ${why}`)] };
      }
      let result = await comparePages({ table: wanted, readFile, origin, served, nowMs: Date.now() });
      // 켠 판이 모든 자리에 퍼지는 데 몇 초가 걸린다.
      for (let retry = 0; served && retry < 6 && Object.keys(result.different).length > 0; retry += 1) {
        await new Promise((resolve) => setTimeout(resolve, 5_000));
        result = await comparePages({ table: wanted, readFile, origin, served, nowMs: Date.now() });
      }
      const wrong = Object.keys(result.different);
      const lines = [
        `같음 ${result.same.length}, 다름 ${wrong.length}, 오늘 낼 것 없음 ${result.absent.length}`,
        ...Object.entries(result.different).map(([path, why]) => `다름 ${path}: ${why}`),
      ];
      if (command === "compare" && values.drop && wrong.length > 0 && result.same.length > 0) {
        const pages = Object.fromEntries(Object.entries(table.pages).filter(([path]) => !wrong.includes(path)));
        writeFileSync(`${values.dir}/table.json`, JSON.stringify({ ...table, pages }));
        return { exitCode: 0, lines: [...lines, "다른 쪽을 표에서 뺐다"] };
      }
      return { exitCode: wrong.length === 0 && result.same.length > 0 ? 0 : 1, lines };
    }
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
  return { exitCode: 2, lines: [USAGE] };
}

runAsEntry(import.meta.url, main);
