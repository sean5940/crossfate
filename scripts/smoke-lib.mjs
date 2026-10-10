/**
 * 연기 테스트(scripts/smoke.mjs)가 쓰는 순수 함수 모음.
 *
 * smoke.mjs 는 import 하는 순간 브라우저를 띄우고 끝에서 프로세스를 종료해서
 * 테스트에서 부를 수 없다. 결제 화면 판별과 합계 계산을 여기로 떼어 단위 테스트로 지킨다.
 */

// 개발용 어댑터 화면이 그리는 안내 문단의 앞부분이다(apps/web/i18n/ko/ui.json 의 purchase.devNotice).
const DEV_NOTICE = "아직 결제 수단이 연결되지 않았습니다";

// 결제창 방식 화면(live 참)이면 CheckoutForm 이 그리는 구매자 정보 입력 칸의 id 다.
// 포트원 설정이 일부 빠진 배포도 live 가 참이라 같은 칸을 그린다. 이 칸만으로는 둘을 가르지 못한다.
const PAYER_FIELD_IDS = ['id="payer-name"', 'id="payer-phone"', 'id="payer-email"'];

/**
 * 서버가 그린 HTML 조각이 개발용 화면인지 결제창 방식 화면인지 알아본다.
 * 앱에 표식을 넣지 않고 화면에 이미 있는 문구와 속성만 보고 판별한다.
 * smoke.mjs 는 결제 구획이 아니라 main 전체의 innerHTML 을 넘기므로,
 * 다른 구획에 같은 문구나 id 가 생기면 판별이 흔들린다.
 * 신호가 둘 다 있거나 둘 다 없으면 어느 쪽인지 알 수 없어 "unknown" 이다.
 *
 * @param {string} fragment
 * @returns {"dev" | "portone" | "unknown"}
 */
export function detectPaymentMode(fragment) {
  const dev = fragment.includes(DEV_NOTICE);
  const portone = PAYER_FIELD_IDS.some((id) => fragment.includes(id));
  if (dev === portone) return "unknown";
  return dev ? "dev" : "portone";
}

/**
 * 결제 모드에 따라 유료 단계를 돌릴지, 그리고 무엇을 기록으로 남길지 정한다.
 * 포트원 화면은 건너뛰고 SKIP 을 남긴다. 판별이 안 된 화면은 건너뛰지 않고 돌리되 실패를 남겨,
 * 앱 문구나 id 가 바뀐 것을 연기 테스트가 조용히 넘어가지 않게 한다.
 *
 * @param {"dev" | "portone" | "unknown"} mode
 * @returns {{ run: boolean, record: "skip" | "fail" | null }}
 */
export function paidStepPlan(mode) {
  if (mode === "portone") return { run: false, record: "skip" };
  if (mode === "unknown") return { run: true, record: "fail" };
  return { run: true, record: null };
}

/**
 * 건너뛴 단계를 알리는 한 줄이다. check() 의 통과·실패 줄과 들여쓰기를 맞춘다.
 *
 * @param {string} name
 * @param {string} detail
 */
export function formatSkipLine(name, detail) {
  return `  SKIP  ${name} — ${detail}`;
}

/**
 * 건너뛴 단계를 results 에 넣을 항목이다. ok 는 true 로 두고 skipped 로 합계에서 가려낸다.
 *
 * @param {string} name
 * @param {string} detail
 */
export function skipResult(name, detail) {
  return { name, ok: true, skipped: true, detail };
}

/**
 * 합계 줄과 종료 코드를 정한다. 건너뛴 단계(skipped)는 돌지 않은 단계라
 * 분모에도 실패에도 넣지 않고 개수만 따로 낸다(건너뛴 항목은 ok 를 true 로 둔다).
 * 건너뜀이 없으면 `N/N 통과` 한 줄이다.
 *
 * @param {{ name: string, ok: boolean, skipped?: boolean, detail?: string }[]} results
 */
export function summarizeResults(results) {
  const skipped = results.filter((r) => r.skipped).length;
  const ran = results.length - skipped;
  const failed = results.filter((r) => !r.ok).length;
  const passed = ran - failed;
  const line = skipped === 0 ? `${passed}/${ran} 통과` : `${passed}/${ran} 통과, ${skipped}건 건너뜀`;
  return { line, exitCode: failed === 0 ? 0 : 1, passed, ran, failed, skipped };
}
