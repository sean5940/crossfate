/**
 * 화면 대비 점검 스크립트 껍데기 (ADR-0029 6절).
 * 구현 task 가 Playwright 와 axe 로 `color-contrast` 규칙만 돌리고 미달이 하나라도 있으면 종료 코드 1 로 끝내게 채운다.
 * 지금은 점검을 하지 않으므로 어떻게 부르든 종료 코드 1 로 끝난다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다(`node apps/web/scripts/qa/contrast-audit.ts`). 외부 패키지를 import 하지 않는다.
 */

/** 점검할 화면 목록이다. 홈, 생년월일, 결과, 결제, 초대, 궁합, 유형 해설, 그룹, 영수증을 채우는 일은 이후 task 가 한다. */
export const AUDIT_SCREENS: readonly { id: string; path: string }[] = [];

/**
 * 사이트 테마 목록이다. 지금 Source 는 다크 한 벌이다(`app/globals.css` 의 `@theme`)라 라이트 분기가 없다.
 * 파스텔로 바꾸는 task 가 이 값을 같이 고친다.
 */
export const SITE_THEMES: readonly string[] = ["dark"];

/** 스텁이다. 화면별 대비 미달을 세는 일은 이후 task 가 채운다. */
export async function auditContrast(input: {
  baseUrl: string;
  screens?: typeof AUDIT_SCREENS;
  themes?: readonly string[];
}): Promise<readonly { screen: string; theme: string; violations: number; nodes: readonly string[] }[]> {
  void input;
  return [];
}

function main(argv: readonly string[]): number {
  void argv;
  console.error("대비 점검은 아직 구현되지 않았습니다");
  return 1;
}

if (process.argv[1]?.endsWith("contrast-audit.ts")) {
  process.exit(main(process.argv.slice(2)));
}
