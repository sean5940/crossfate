/**
 * 배포할 묶음(`.open-next`)으로 저장본을 뜬다. 운영에 닿지 않는다.
 *
 *   pnpm front:capture --out <폴더> [--now <ISO 8601>] [--all] [--only <앞부분>] [--workers 4] [--port 8788]
 *
 * `<폴더>/capture.json` 에 실을 글과 뺀 까닭을 남긴다. 표와 앞단 판은 `publish.ts` 가 만든다.
 * 스위치는 이름이 같은 환경값에서 읽고 `FRONT_SNAPSHOT_VARS` 가 가리키는 JSON 파일의 값을 위에 얹는다.
 * 운영에만 있는 스위치를 환경값으로 넘기면 빌드에도 들어가므로 파일을 따로 둔다. 파일은 저장소 밖에 둔다.
 * 값이 뒤와 다르면 견줄 때 드러나고 그 화면은 실리지 않는다.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, totalmem } from "node:os";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { runAsEntry } from "../ops/ops-cli.ts";
import { withReleaseDefaults } from "../release/build-env.mjs";
import { snapshotPaths } from "./pages.ts";
import { freePorts, startRenderer, type Renderer } from "./render.ts";
import { asksFor, judgePage, snapshotDays, stylesheetsOf, type CapturedPage } from "./snapshot.ts";

const WEB_DIR = fileURLToPath(new URL("../../", import.meta.url));
/** 화면 글을 바꾸는 운영 값이다. 이름만 적는다. */
export const CAPTURE_SWITCHES: readonly string[] = [
  "ENABLED_LOCALES", "GLOBAL_LAUNCH", "GLOBAL_SALES", "OVERSEAS_SALES", "BELL_TOGETHER", "BELL_WISH_LINE",
  "FORTUNE_CALENDAR_PHASES", "AGE_GATE_KO", "AGE_GATE_EN", "KAKAO_JS_KEY", "GOOGLE_SITE_VERIFICATION", "NAVER_SITE_VERIFICATION",
];

export interface Capture {
  build: string;
  /** 화면이 부르는 모양 파일의 글이다. 켤 때는 빌드 산출물이 없을 수 있어 함께 남긴다. */
  css: Record<string, string>;
  capturedAt: number;
  expiresAt: number;
  tried: number;
  seconds: number;
  pages: CapturedPage[];
  skipped: Record<string, string>;
  /** 실은 쪽 가운데 빠진 날이다. */
  missing: Record<string, Record<string, string>>;
}

/**
 * 한 대가 메모리를 0.7GB 쯤 쓴다. 다른 일이 도는 기기를 멈추지 않게 메모리 6GB 와 코어 셋마다 한 대까지만 띄운다.
 * macOS 는 남은 메모리를 실제보다 훨씬 적게 알려 전체 크기로 센다.
 */
export function workerCount(asked: number, totalBytes: number, cores: number): number {
  return Math.max(1, Math.min(asked, Math.floor(totalBytes / 6e9), Math.floor(cores / 3)));
}

const byKey = <T>(record: Record<string, T>) => Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : 1)));

export async function capture(options: {
  now: number;
  out: string;
  workers: number;
  port: number;
  all?: boolean;
  only?: string;
  switches: Readonly<Record<string, string | undefined>>;
}): Promise<Capture> {
  const startedAt = performance.now();
  mkdirSync(options.out, { recursive: true });
  // 읽을거리 목록은 색인 스위치를 `process.env` 에서 읽는다. 배포 빌드와 같은 기본값을 채워야 쪽이 빠지지 않는다.
  Object.assign(process.env, withReleaseDefaults(process.env));
  const switches = withReleaseDefaults(options.switches);
  const vars = Object.fromEntries(CAPTURE_SWITCHES.flatMap((name) => (switches[name] ? [[name, switches[name]!]] : [])));
  const paths = snapshotPaths(vars, options.all).filter((path) => options.only === undefined || path.startsWith(options.only));
  const days = snapshotDays(options.now);

  const count = Math.min(workerCount(options.workers, totalmem(), availableParallelism()), paths.length);
  const renderers: Renderer[] = [];
  const pages: CapturedPage[] = [];
  const skipped: Record<string, string> = {};
  const missing: Capture["missing"] = {};
  try {
    const ports = await freePorts(options.port, count);
    // 하나가 뜨지 못해도 뜬 것은 끄고 끝낸다.
    const boots = await Promise.allSettled(ports.map((port, i) => startRenderer({ port, dir: `${options.out}/render-${i}`, vars })));
    for (const boot of boots) if (boot.status === "fulfilled") renderers.push(boot.value);
    const failed = boots.find((boot) => boot.status === "rejected");
    if (failed) throw failed.reason;

    const queue = [...paths];
    // 한 대는 한 번에 화면 하나만 그린다. 시계를 함께 쓰기 때문이다.
    await Promise.all(
      renderers.map(async (renderer) => {
        for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
          const result = judgePage(days, await renderer.render(asksFor(path, days)));
          if ("reason" in result) {
            skipped[path] = result.reason;
            continue;
          }
          pages.push({ path, parts: result.parts });
          if (Object.keys(result.missing).length > 0) missing[path] = result.missing;
        }
      }),
    );
  } finally {
    for (const renderer of renderers) renderer.stop();
    for (let i = 0; i < count; i += 1) rmSync(`${options.out}/render-${i}`, { recursive: true, force: true });
  }
  return {
    css: Object.fromEntries(stylesheetsOf(pages).map((href) => [href, readFileSync(`${WEB_DIR}.open-next/assets${href}`, "utf8")])),
    build: readFileSync(`${WEB_DIR}.next/BUILD_ID`, "utf8").trim(),
    capturedAt: options.now,
    expiresAt: days.at(-1)!.until,
    tried: paths.length,
    seconds: Math.round((performance.now() - startedAt) / 1000),
    pages: pages.sort((a, b) => (a.path < b.path ? -1 : 1)),
    skipped: byKey(skipped),
    missing: byKey(missing),
  };
}

export function captureReport(result: Capture): string[] {
  return [
    `본 쪽 ${result.tried}, 실은 쪽 ${result.pages.length}, 날마다 다른 쪽 ${result.pages.filter((page) => page.parts.length > 1).length}, ${result.seconds}초`,
    ...Object.entries(result.skipped).map(([path, reason]) => `뺌 ${path}: ${reason}`),
    ...Object.entries(result.missing).map(([path, days]) => `빠진 날 ${path}: ${Object.entries(days).map((day) => day.join(" ")).join(", ")}`),
  ];
}

export async function main(argv: string[]): Promise<{ exitCode: 0 | 1 | 2; lines: string[] }> {
  const { values } = parseArgs({
    args: argv,
    strict: true,
    options: {
      out: { type: "string" },
      now: { type: "string" },
      all: { type: "boolean", default: false },
      only: { type: "string" },
      workers: { type: "string", default: "4" },
      port: { type: "string", default: "8788" },
    },
  });
  if (!values.out) return { exitCode: 2, lines: ["--out 이 필요하다"] };
  const now = values.now === undefined ? Date.now() : Date.parse(values.now);
  if (!Number.isFinite(now)) return { exitCode: 2, lines: ["--now 는 ISO 8601 이다"] };
  const extraFile = process.env.FRONT_SNAPSHOT_VARS;
  const extra = extraFile ? (JSON.parse(readFileSync(extraFile, "utf8")) as Record<string, string>) : {};
  const result = await capture({
    now, out: values.out, workers: Number(values.workers), port: Number(values.port), all: values.all, only: values.only, switches: { ...process.env, ...extra },
  });
  writeFileSync(`${values.out}/capture.json`, JSON.stringify(result));
  return { exitCode: 0, lines: captureReport(result) };
}

runAsEntry(import.meta.url, main);
