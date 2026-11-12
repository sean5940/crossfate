/**
 * 첫 화면 점검 스크립트 껍데기 (ADR-0029 6절).
 * 구현 task 가 Playwright 로 첫 화면에 Key 요소가 드는지 보게 채운다.
 * 지금은 점검을 하지 않으므로 어떻게 부르든 종료 코드 1 로 끝난다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다(`node apps/web/scripts/qa/first-view-check.ts`). 외부 패키지를 import 하지 않는다.
 */

export const FIRST_VIEW_SIZES = [
  { width: 375, height: 667 },
  { width: 1280, height: 800 },
] as const;

/** 스텁이다. 첫 화면 안 요소 여부를 재는 일은 이후 task 가 채운다. */
export async function checkFirstView(input: {
  baseUrl: string;
  path: string;
  keys: readonly string[];
  size: { width: number; height: number };
  cookie?: string;
}): Promise<{ scrollY: number; inViewport: Readonly<Record<string, boolean>> }> {
  void input;
  return { scrollY: 0, inViewport: {} };
}

function main(argv: readonly string[]): number {
  void argv;
  console.error("첫 화면 점검은 아직 구현되지 않았습니다");
  return 1;
}

if (process.argv[1]?.endsWith("first-view-check.ts")) {
  process.exit(main(process.argv.slice(2)));
}
