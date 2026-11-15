/**
 * scripts/smoke-lib.mjs 의 타입 선언이다. TS 시험이 .mjs 를 import 해도 typecheck 가 서게 한다.
 *
 * SmokeRunSummary 는 apps/web/server/metrics/smoke-run-check.ts 의 같은 이름 타입과 글자까지 같게 따로 선언한다.
 * scripts/ 는 apps/web/ 을 import 하지 않는다. 두 선언은 구조가 같아 서로 넘겨도 typecheck 가 선다.
 */

export interface SmokeRunSummary {
  kind: "smoke_run_summary";
  runId: string;
  baseUrl: string;
  resultIds: string[];
  unmarkedResultIds: string[] | null;
  markerCheck: "ok" | "skipped" | "failed";
  aborted?: true;
}

type PaymentMode = "dev" | "portone" | "unknown";

interface SmokeTarget {
  country: string;
  locale: string;
  page: string;
  path: string;
}

type CheckOutcome = { ok: true } | { ok: false; reason: string };

// ---- 결제 화면 판별과 합계 ----

export declare function detectPaymentMode(fragment: string): PaymentMode;

export declare function paidStepPlan(mode: PaymentMode): { run: boolean; record: "skip" | "fail" | null };

export declare function formatSkipLine(name: string, detail: string): string;

export declare function skipResult(
  name: string,
  detail: string,
): { name: string; ok: true; skipped: true; detail: string };

export declare function summarizeResults(
  results: readonly { name: string; ok: boolean; skipped?: boolean; detail?: string }[],
): { line: string; exitCode: 0 | 1; passed: number; ran: number; failed: number; skipped: number };

// ---- 영어판 모드 ----

export declare const EU_UK_COUNTRY_CODES: string[];

export declare const TEST_COUNTRY_HEADER: string;

export declare const PAY_BUTTON_SELECTORS: string[];

export declare const PAY_BUTTON_KEY_PATTERNS: RegExp[];

export declare function parseSmokeArgs(
  argv: readonly string[],
):
  | { mode: "legacy"; base: string }
  | {
      mode: "eu-uk" | "locale-redirect" | "en-first-screen";
      base: string;
      resultId?: string;
      matchId?: string;
      path: string;
      injectPayingPage?: true;
    }
  | { error: string };

export declare function buildEuUkTargets(ids: {
  resultId: string;
  matchId: string;
}): (SmokeTarget & { kind: "eu_uk" })[];

export declare function buildInjectedPayingTarget(ids: { resultId: string }): SmokeTarget & { kind: "eu_uk" };

export declare function buildControlTargets(ids: {
  resultId: string;
  matchId: string;
}): (SmokeTarget & { kind: "control" })[];

export declare function countPayElements(html: string): number;

export declare function tallyEuUkObservations(
  observations: readonly {
    kind: "eu_uk" | "control";
    country: string;
    locale: string;
    page: string;
    status: number | null;
    payElements: number;
  }[],
): {
  euUkPaymentWindowOpened: number;
  controlPaymentElementsOk: boolean;
  failures: string[];
  tail: string[];
  exitCode: 0 | 1;
};

export declare function compareRedirects(
  a: { status: number; location: string | null },
  b: { status: number; location: string | null },
): CheckOutcome;

export declare function checkEnFirstScreen(screen: { status: number; html: string }): CheckOutcome;

// ---- 연기 테스트 표지(ADR-0031 6절) ----

export declare const SMOKE_TOKEN_HEADER: string;

export declare const SMOKE_RUN_HEADER: string;

export declare function isLocalDevTarget(baseUrl: string): boolean;

export declare function newSmokeRunId(now: Date, randomHex: string): string;

export declare function smokeMarkerHeaders(token: string | null, runId: string): Record<string, string>;

export declare function smokeBrowserContextOptions(
  token: string | null,
  runId: string,
): { extraHTTPHeaders: Record<string, string> };

export declare function isSameOrigin(requestUrl: string, baseUrl: string): boolean;

export declare function stripSmokeHeadersForOrigin(
  requestUrl: string,
  baseUrl: string,
  headers: Record<string, string>,
): Record<string, string>;

export declare function resultIdFromUrl(url: string): string | null;

export declare function formatSmokeRunSummary(summary: SmokeRunSummary): string;

export declare function guardSmokeTarget(options: {
  baseUrl: string;
  token: string | null;
}): { ok: true } | { ok: false; exitCode: 2; line: string };

export declare function finishSmokeRun(options: {
  baseUrl: string;
  token: string | null;
  runId: string;
  resultIds: readonly string[];
  stepsExitCode: 0 | 1;
  fetch: typeof fetch;
  log: (line: string) => void;
  aborted?: boolean;
  abortOnCheckFailure?: boolean;
}): Promise<{ exitCode: 0 | 1; summary: SmokeRunSummary; requests: number }>;

export declare const LANDING_SKIP_HEADER: string;

export declare function landingSkipHeaders(): Record<string, string>;

export declare function smokeContextOptions(extra?: Record<string, string>): {
  extraHTTPHeaders: Record<string, string>;
};

export declare function newSmokeContext(
  browser: { newContext(options: object): Promise<unknown> },
  extra?: Record<string, string>,
): Promise<unknown>;

export declare function formatSmokeRunStart(start: { runId: string; baseUrl: string; startedAt: Date }): string;

/** 같은 아이디는 한 번만, 넣은 순서로 둔다. */
export interface SmokeRunRecorder {
  addResultId(id: string): void;
  resultIds(): string[];
}

export declare function runGuardedSmoke(options: {
  baseUrl: string;
  token: string | null;
  runId: string;
  now: () => Date;
  fetch: typeof fetch;
  log: (line: string) => void;
  logError: (line: string) => void;
  body: (recorder: SmokeRunRecorder) => Promise<0 | 1>;
}): Promise<{ exitCode: 0 | 1; summary: SmokeRunSummary; requests: number; aborted: boolean }>;
