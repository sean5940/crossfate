<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: payment-launch
task-id: TASK-10
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-10.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-10 연기 테스트가 포트원 결제 모드를 알아보고 결제 단계를 건너뛴다

## 판정 요약

- 만드는 것: 결제 화면이 개발용인지 포트원 결제창 방식인지 알아보는 순수 함수와 합계 집계 함수를 `scripts/smoke-lib.mjs` 로 분리한다(단위 테스트 포함). `scripts/smoke.mjs` 는 그 판별로 「유료 리포트」와 궁합 열기 단계를 `SKIP` 으로 건너뛰고 합계에 건너뛴 개수를 따로 낸다. 앱 코드는 한 줄도 고치지 않는다.
- 지금 판정할 것:
  - 범위 확장(task V3 와 다르게 감): task §1 목적과 §4 V3 는 「유료 리포트」 단계만 건너뛰라고 적었다. 그런데 `scripts/smoke.mjs` [6] 의 궁합 열기(L203-L238)도 개발용 어댑터를 전제로 한다. 포트원 화면에서는 구매자 정보 칸 검증(`CheckoutForm.tsx` L84-L96)에 걸려 제출이 일어나지 않는다. 스크립트는 `두 사람의 결`을 15초 기다리다 예외를 내고 흐름을 끝낸다. [8-4] 에는 닿지도 못한다. [8-4] 만 건너뛰면 §1 의 "포트원 프리뷰에서도 실패하지 않는다"가 이뤄지지 않으므로 궁합 열기도 같은 판별로 건너뛴다(Batch 3, 따로 되돌릴 수 있다). task 글자 그대로만 하려면 Batch 3 을 빼야 한다. 그러면 포트원 화면에서 smoke 가 [6] 에서 계속 실패한다.
- 남은 위험:
  - V1(개발 서버를 띄운 실측)은 무인 워커가 돌리지 못한다. allowlist 에 `corepack pnpm dev` 와 `node scripts/smoke.mjs` 가 없고 `ultra.config.json` 주석도 연기 테스트를 무인 게이트에서 뺐다고 적었다. 통과 개수를 PR 본문에 적는 일은 사람이 한다. 무인에서 확인하는 범위는 단위 테스트와 `node --check scripts/smoke.mjs`(문법)까지다. `smoke.mjs` 안에서 판별 함수를 부르는 위치와 들여써 감싼 구간은 직접 실행하기 전까지 검증되지 않는다.
  - 포트원 화면에서 SKIP 이 실제로 나는지는 포트원 테스트 키가 든 프리뷰에서 한 번 돌려 봐야 안다. SKIP 뒤의 나머지 단계가 통과하는지도 같다(예: [6-2] 잠긴 궁합의 공유 이미지가 `bytes > 10_000` 단언을 넘는지).
  - 화면만으로는 포트원 정상 설정과 포트원 값이 일부 빠진 배포(`blockedAdapter`: `live` 참, `notice` 없음)를 가르지 못한다. 둘 다 `portone` 으로 읽혀 SKIP 되므로 잘못 설정된 배포가 SKIP 뒤에 가려질 수 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 판별은 앱 코드를 고치지 않고 서버가 그리는 화면 조각으로 한다. 읽은 근거는 셋이다.
  - `Paywall.tsx` L97-L101 은 `live` 가 거짓일 때만 개발용 안내 문단(`notice`)을 그린다.
  - `CheckoutForm.tsx` L205-L259 는 `live` 가 참일 때만 구매자 정보 칸(`id="payer-name"`·`"payer-phone"`·`"payer-email"`)을 그린다.
  - 어댑터 선택은 `purchase.ts` L94-L117·L147-L152 와 `payment/config.ts` L40-L59 가 정한다. 개발용은 `live` 거짓에 `notice` 있음이고 포트원은 `live` 참에 `notice` 없음이다.
  - 그래서 신호는 둘이다. 개발용 신호는 조각에 `아직 결제 수단이 연결되지 않았습니다`(`apps/web/i18n/ko/ui.json` L389 `purchase.devNotice` 의 앞부분)가 있는 것이다. 이 문구는 `smoke.mjs` L322-L323 이 이미 단언한다. 결제창 신호는 조각에 `id="payer-name"`·`"payer-phone"`·`"payer-email"` 중 하나가 있는 것이다.
  - 한쪽 신호만 있으면 그 모드다. 둘 다 있거나 둘 다 없으면 `unknown` 이다.
- A2: `portone` 은 "결제창 방식 화면(`live` 참)"이다. 포트원 값 일부 누락(`misconfigured`)도 같은 화면이라 `portone` 으로 읽힌다. 둘을 가르려면 앱에 표식을 넣어야 한다. task §2 가 "화면 문구·속성으로 판별할 수 있으면 그쪽을 우선"하고 앱 코드는 최소 변경으로 제한하므로 표식은 넣지 않는다.
- A3: `scripts/smoke.mjs` 는 import 하면 안 된다. 최상위에서 `import { chromium } from "playwright"`(L10)와 `const browser = await launch()`(L54)를 실행하고 끝에서 `process.exit()`(L484)를 부른다. 그래서 판별과 집계는 새 모듈 `scripts/smoke-lib.mjs` 로 분리하고 `smoke.mjs` 가 그것을 import 한다. 선례는 `scripts/i18n/check-locale.mjs`(export 와 직접 실행 가드)와 짝 테스트 `scripts/i18n/check-locale.test.mjs` 다.
- A4: 테스트 환경은 선례로 확인했다.
  - 루트 `vitest.config.ts` 가 있다(alias `@` 만 정의한다). AGENTS.md 와 `docs/conventions.md` 5절의 "설정 파일 없이"는 지금과 다르다. `include` 를 건드리지 않아 기본값(`**/*.{test,spec}.?(c|m)[jt]s?(x)`)이 살아 있다. 선례 `scripts/i18n/check-locale.test.mjs` 가 `.mjs` 모듈을 import 하는데 루트 `vitest run` 에 잡힌다.
  - 루트 `tsconfig.json` 은 `files: []` 에 references 다섯 개를 건다. `packages/*` 네 개는 `src/**/*.ts` 만 보고 `apps/web` 의 include 는 자기 디렉터리 기준이다. 그래서 `scripts/` 는 typecheck 에 들어가지 않는다. `.test.mjs` 가 `.mjs` 를 import 해도 TS7016(선언 없음)은 나지 않는다. 대신 새 두 파일은 타입 검사를 받지 않는다(JSDoc 으로만 형태를 적는다).
  - ESLint 는 `apps/web` 안에서만 돈다(`apps/web/package.json` 의 `"lint": "eslint"`). `scripts/` 는 대상이 아니다.
- A5: V2 의 "`unknown` 이면 건너뛰지 않고 실패한다"는 이렇게 읽는다. 단계를 SKIP 하지 않고 개발용 흐름 그대로 돌린다. 판별 실패 검사 하나는 실패로 추가해 남긴다. 단계 본문이 우연히 통과해도 종료 코드는 1 이다.
- A6: "건너뛴 개수"는 SKIP 된 단계 수다(검사 개수가 아니다). 건너뛴 단계가 0 이면 합계 줄은 지금처럼 `N/N 통과` 로 둔다. AGENTS.md 가 적은 `81/81` 문구와 V1 의 "이전과 같은 통과 개수"를 지키려는 것이다. 1 이상이면 `N/M 통과, K건 건너뜀` 으로 낸다. `M` 은 실제로 돈 검사 수이고 SKIP 은 분모에도 실패에도 넣지 않는다.
- A7: [8-4] 는 단계째로 건너뛴다. 안내 문구·미리보기·체크 전 비활성 같은 앞쪽 검사는 포트원 화면에서도 맞을 수 있다. 하지만 포트원 화면을 무인으로 확인할 길이 없어 "실패하지 않는다"를 보장하지 못한다. 범위를 좁히는 일은 포트원 화면 실측 뒤로 미룬다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `scripts/smoke-lib.mjs` | 신규 | `detectPaymentMode`(`dev`·`portone`·`unknown`), `paidStepPlan`(모드별로 단계를 돌릴지와 무엇을 남길지), `formatSkipLine`(`SKIP` 한 줄), `summarizeResults`(합계 줄과 종료 코드)를 순수 함수로 export 한다. 최상위 부수효과는 없다 | read |
| `scripts/smoke-lib.test.mjs` | 신규 | 위 함수들의 단위 테스트. 화면 조각 픽스처는 앱의 실제 소스에서 읽는다(Batch 1) | read |
| `scripts/smoke.mjs` | 수정 | 위 함수 import, `skip()`·`shouldRunPaidStep()` 추가, [8-4](L305-L345)와 [6] 궁합 열기(L203-L238)를 판별 결과로 감싼다. 끝의 합계 3줄(L482-L484)은 `summarizeResults` 로 바꾼다 | read |

**손대지 말 것**:

- `apps/web/components/Paywall.tsx`, `apps/web/components/premium/CheckoutForm.tsx`: 판별 근거로 읽기만 한다. task §2 가 "앱 코드는 판별 하나를 위한 최소 변경 외에는 건드리지 않는다"고 했고 이 계획은 앱 변경이 0 이다. 단위 테스트가 `CheckoutForm.tsx` 에서 `payer-*` id 를 읽으므로 id 를 바꾸면 테스트가 먼저 깨진다. 의도한 동작이다.
- `apps/web/i18n/ko/ui.json`: 테스트가 `purchase.devNotice` 를 읽는다. 문구를 바꾸면 테스트와 `smoke.mjs` L323 이 함께 어긋나므로 같이 고친다.
- `apps/web/lib/purchase.ts`, `apps/web/lib/payment/config.ts`: 어댑터 선택 로직이다. 읽기만 한다.
- `smoke.mjs` 의 [6] 궁합 열기와 [8-4] 밖 구간(1~5, 6-2, 7~9, 8-2~8-8), `check()` 시그니처, `settled`·`footerBusinessOk`·`launch`: 그대로 둔다. TASK-5 가 같은 파일을 고칠 수 있어(task §3) 바꾸는 범위를 좁게 잡는다.
- 포트원 결제창 자동 조작, 새 연기 테스트 시나리오, `package.json` 의존성: task 의 non-goals 다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결제 화면 판별·단계 계획·합계 집계를 순수 함수로 분리하고 단위 테스트로 고정 | `scripts/smoke-lib.mjs`, `scripts/smoke-lib.test.mjs` | 새 테스트 `scripts/smoke-lib.test.mjs`(판정 순서·null 빈값·경계값을 새로 쓰므로 필수). `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 95ff21d` green. 두 파일 합쳐 약 180줄 안쪽이 목표다. 넘기면 `formatSkipLine`·`summarizeResults` 와 그 테스트를 떼어 Batch 1b 로 만든다 |
| 2 | 연기 테스트가 포트원 화면이면 「유료 리포트」 단계를 SKIP 하고 합계에 건너뜀을 낸다 | `scripts/smoke.mjs` | `node --check scripts/smoke.mjs`. `git diff -w` 로 개발용 경로의 `check()` 줄과 합계 줄이 그대로인지 대조. 게이트 래퍼 green. 약 110줄(대부분 들여쓰기 변경) |
| 3 | 궁합 열기 단계도 같은 판별로 건너뛴다 | `scripts/smoke.mjs` | `node --check scripts/smoke.mjs`. `git diff -w` 대조. 게이트 래퍼 green. 약 75줄. 판정 요약의 범위 확장을 거절하면 이 batch 만 뺀다 |

Batch 1 에서 만드는 모양(워커가 따를 윤곽이다. 구현 본문은 워커가 쓴다):

- `detectPaymentMode(fragment)`: 개발용 신호와 결제창 신호를 각각 불리언으로 구해 같으면 `unknown` 을 돌려준다. 다르면 신호가 선 쪽을 돌려준다. 빈 문자열은 두 신호가 모두 없어 `unknown` 이다.
- `paidStepPlan(mode)`: `portone` 은 `{ run: false, record: "skip" }`, `unknown` 은 `{ run: true, record: "fail" }`, `dev` 는 `{ run: true, record: null }` 이다.
- `formatSkipLine(name, detail)`: `  SKIP  ${name} — ${detail}` 꼴의 한 줄이다(`check()` 의 `  통과  ` 줄과 들여쓰기가 같다).
- `summarizeResults(results)`: 항목은 `{ name, ok, skipped?, detail }` 이다. `skipped` 는 분모와 실패에서 뺀다. `{ line, exitCode, passed, ran, failed, skipped }` 를 돌려준다. 건너뜀이 0 이면 `line` 은 `${passed}/${ran} 통과` 이고 1 이상이면 `${passed}/${ran} 통과, ${skipped}건 건너뜀` 이다. `exitCode` 는 `failed === 0 ? 0 : 1` 이다.
- 함수 위에 한국어 주석으로 왜 있는지 적는다(`docs/conventions.md` 5절의 "테스트 위에 왜 이 검사가 있는지 주석").

Batch 1 테스트 윤곽(`describe` 는 명사구, `it` 은 한국어 동작 문장이다. `docs/conventions.md` 5절):

- 픽스처는 구현의 상수를 되읽지 않고 앱의 실제 값에서 만든다. 개발용 조각은 `apps/web/i18n/ko/ui.json` 의 `purchase.devNotice` 를 감싼 문단과 동의 칸·버튼 마크업으로 만든다. 결제창 조각은 `apps/web/components/premium/CheckoutForm.tsx` 소스에서 `id="payer-…"` 를 `matchAll` 로 모아 `<input>` 으로 만든다. 앱의 문구나 id 가 바뀌면 판별이 어긋나 테스트가 먼저 빨개진다. 경로는 선례처럼 `fileURLToPath(import.meta.url)` 에서 루트를 구한다.
- 판별: 개발용 안내만 있으면 `dev`, 구매자 정보 칸만 있으면 `portone`, 둘이 함께 있으면 `unknown`, 빈 문자열이면 `unknown` 이다.
- 단계 계획: `dev` 는 돌리고 기록이 없다. `portone` 은 안 돌리고 `skip` 을 남긴다. `unknown` 은 돌리고 `fail` 을 남긴다.
- 건너뜀 줄: `SKIP` 으로 시작하는 한 줄이다.
- 합계: 건너뜀이 0 이면 `N/N 통과` 그대로다. 건너뛴 단계는 실패로 세지 않고 `K건 건너뜀` 을 따로 낸다(종료 코드 0). 실패가 하나라도 있으면 건너뜀이 있어도 종료 코드가 1 이다.

Batch 2 에서 `smoke.mjs` 를 바꾸는 방식:

- 파일 맨 위 import 에 `./smoke-lib.mjs` 를 더한다(`playwright` import 는 그대로 둔다).
- `skip(name, detail)`: `results` 에 `{ name, ok: true, skipped: true, detail }` 을 넣고 `formatSkipLine` 으로 찍는다. `check()` 는 건드리지 않는다.
- `shouldRunPaidStep(page, label)`: `page.locator("main").innerHTML()` 을 `detectPaymentMode` 와 `paidStepPlan` 에 차례로 넣는다. `record` 가 `skip` 이면 `skip(label, "결제창 방식 화면이라 건너뜀")` 을 남긴다. `fail` 이면 `check(\`${label}: 결제 화면 방식을 알아본다\`, false, …)` 를 남긴다. 마지막에 `plan.run` 을 돌려준다. 판별은 이미 그려진 잠금 화면에서 한다(결과 화면과 궁합 화면 모두 `main` 안에 결제 구획이 있다).
- [8-4]: 제목 출력과 `page.goto(resultUrl)`(L305-L306)는 그대로 둔다. 그 다음 `if (await shouldRunPaidStep(page, "유료 리포트")) { … }` 로 L307-L345(`locked` 읽기부터 `돈을 받지 않았음을 리포트에도 남긴다`까지)를 감싼다. 블록 안에서만 쓰는 변수(`locked`, `openButton`, `slowUnlock`, `unlocking`, `unlockedReport`)는 블록 밖에서 참조하지 않는다.
- 끝의 합계: L482-L484 를 `const summary = summarizeResults(results); console.log(\`\n${summary.line}\`); process.exit(summary.exitCode);` 로 바꾼다.
- 파일 머리의 사용법 주석에 포트원 화면이면 결제 단계가 SKIP 으로 나온다는 한 줄을 더한다.

Batch 3 에서 `smoke.mjs` 를 바꾸는 방식:

- [6] 에서 `lockedMatch` 검사 4개(L191-L201)는 그대로 둔다. L203-L238(동의 칸 체크, 열기 클릭, 열린 궁합 검사 끝까지)을 `if (await shouldRunPaidStep(page, "궁합 열기")) { … }` 로 감싼다. `matchBody` 는 이 블록 안에서만 쓴다. 뒤의 [6-2] 가 쓰는 `page.url()` 은 궁합 주소 그대로라 영향이 없다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `scripts/smoke-lib.test.mjs`: 개발용 조각(ko `devNotice` 문단, 구매자 칸 없음)에 `detectPaymentMode` 는 `dev`, `paidStepPlan("dev")` 는 `{ run: true, record: null }`(건너뛰지 않는다). `summarizeResults` 에 건너뜀 0건·전부 통과를 넣으면 `line` 이 `N/N 통과`(기존 한 줄)이고 종료 코드가 0 | 개발용 어댑터 상태에서 `corepack pnpm dev` 로 서버를 띄우고 `node scripts/smoke.mjs http://localhost:3000` 을 돌리면 이전과 같은 통과 개수가 나오고 「유료 리포트」 단계가 건너뛰어지지 않는다. 통과 개수를 PR 본문에 적는다. |
| V1 | 3 | integration | `scripts/smoke.mjs` 전체 흐름. `corepack pnpm dev`(포트원 환경 변수 없음 = 개발용 어댑터) 뒤 `node scripts/smoke.mjs http://localhost:3000`. base `95ff21d` 에서 한 번 이 브랜치에서 한 번 돌려 합계 줄을 비교한다. 단언: 둘 다 `N/N 통과`(같은 N), `SKIP` 줄 0개, 「유료 리포트」와 「궁합 열기」 검사 줄이 그대로 나온다. 기록: PR 본문에 N. 무인 워커는 서버를 못 띄워 사람이 돌린다 | 개발용 어댑터 상태에서 `corepack pnpm dev` 로 서버를 띄우고 `node scripts/smoke.mjs http://localhost:3000` 을 돌리면 이전과 같은 통과 개수가 나오고 「유료 리포트」 단계가 건너뛰어지지 않는다. 통과 개수를 PR 본문에 적는다. |
| V2 | 1 | unit | `scripts/smoke-lib.test.mjs`: `detectPaymentMode` 에 개발용 조각은 `dev`, 결제창 조각(`CheckoutForm.tsx` 소스에서 읽은 `payer-*` id 로 만든 입력 칸)은 `portone`, 두 신호가 함께 있는 조각은 `unknown`, 빈 문자열은 `unknown`. `paidStepPlan("unknown")` 은 `{ run: true, record: "fail" }`(건너뛰지 않고 실패를 남긴다) | 결제 모드 판별 함수(스크립트에서 분리해 `export`)에 개발용 화면 조각과 포트원 결제창 화면 조각을 넣은 단위 테스트가 각각 `dev`, `portone` 을 돌려준다. 판별이 안 되는 입력은 `unknown` 이고 이때 스크립트는 단계를 건너뛰지 않고 실패한다. |
| V3 | 1 | unit | `scripts/smoke-lib.test.mjs`: `paidStepPlan("portone")` 은 `{ run: false, record: "skip" }`. `formatSkipLine` 결과는 `SKIP` 으로 시작하는 한 줄. `summarizeResults` 에 통과 3·건너뜀 1을 넣으면 `3/3 통과, 1건 건너뜀`·실패 0·종료 코드 0. 통과 1·실패 1·건너뜀 1을 넣으면 종료 코드 1 | 판별이 `portone` 이면 스크립트가 「유료 리포트」 단계를 건너뛴 사실을 출력(`SKIP` 한 줄)하고 통과/실패 합계에서 실패로 세지 않는다. 합계 출력에 건너뛴 개수가 따로 나온다. |
| V3 | 2 | integration | 연결 코드는 `node --check scripts/smoke.mjs` 로 문법만 무인 확인한다. 실제 확인은 포트원 테스트 키를 넣은 프리뷰(`cd apps/web && corepack pnpm cf:preview`, 8787 포트 충돌 주의)나 개발 서버에 `node scripts/smoke.mjs <주소>` 를 돌려 `SKIP  유료 리포트` 줄과 합계의 `건너뜀` 을 본다. Batch 3 뒤에는 `SKIP  궁합 열기` 도 나온다. 사람 몫이다(포트원 키가 필요하다) | 판별이 `portone` 이면 스크립트가 「유료 리포트」 단계를 건너뛴 사실을 출력(`SKIP` 한 줄)하고 통과/실패 합계에서 실패로 세지 않는다. 합계 출력에 건너뛴 개수가 따로 나온다. |

## 5. 리스크·트레이드오프

- 리스크: 판별 신호가 앱 쪽 id 와 문구에 걸린다.
  - 대응: 앱이 id 나 `devNotice` 문구를 바꾸면 해당 모드가 `unknown` 이 되어 smoke 가 실패한다. 조용히 통과하지 않는 방향이다. 단위 테스트가 픽스처를 앱의 실제 소스와 사전에서 읽으므로 어긋남은 smoke 를 돌리기 전에 CI 에서 먼저 잡힌다.
- 리스크: 정상 포트원 설정과 포트원 값 일부 누락 배포가 같은 `portone` 으로 읽혀 SKIP 된다(A2).
  - 대응: 이번에는 받아들인다. 가르려면 앱에 표식이 필요해 task 범위(앱 코드 최소 변경)를 넘는다. SKIP 줄의 사유 문구에는 "결제창 방식 화면"이라고만 적고 "포트원 정상"이라고 단정하지 않는다.
- 리스크: 포트원 화면에서 SKIP 뒤 단계가 실패할 수 있다(예: 잠긴 궁합의 공유 이미지 크기 단언). 무인에서는 돌려 볼 수 없다.
  - 대응: 판정 요약의 "남은 위험"에 올렸다. 사람이 포트원 테스트 키 프리뷰에서 한 번 돌려 확인한다.
- 리스크: `smoke.mjs` 를 두 구간 들여써 감싸므로 diff 가 크다(약 185줄 중 대부분이 들여쓰기다).
  - 대응: Batch 2 와 3 으로 나눈다. 리뷰는 `git diff -w` 로 한다. 개발용 경로의 `check()` 줄과 합계 줄이 바뀌지 않았다는 대조를 각 batch 검증에 넣었다.
- 리스크: TASK-5 와 이 task 가 모두 `smoke.mjs` 를 고친다(task §3). base 는 TASK-5 브랜치 끝(`95ff21d`)이라 지금은 충돌이 없다. 그 브랜치가 더 바뀌거나 다른 task 가 같은 줄을 건드리면 병합에서 충돌할 수 있다.
  - 대응: 바꾸는 범위를 [6]·[8-4]·파일 끝 합계·import·헬퍼 두 개로 좁혔다.
- 리스크: 새 두 파일은 typecheck 와 lint 대상이 아니라 형태 오류를 정적 검사가 잡지 못한다(A4).
  - 대응: 순수 함수가 작고 단위 테스트가 모든 분기를 밟는다. 대상에 넣으려면 tsconfig 나 lint 설정을 바꿔야 해서 task 범위 밖이다.
- fan-in: `scripts/smoke.mjs` 는 진입점 스크립트라 export 가 없고 코드에서 import 하는 곳이 없다. 참조는 루트 `package.json` 의 `smoke` 스크립트(실행)와 `docs/conventions.md` L85·`docs/architecture.md` L80·L101 의 서술뿐이다. 새 모듈 `smoke-lib.mjs` 는 신규라 호출자가 `smoke.mjs` 와 그 테스트 하나씩이다. graphify skip 사유: `.planning/graphify-out/graph.json` 이 이 worktree 에 없고 변경이 신규 파일 둘과 export 없는 스크립트 내부뿐이라 공용 심볼 수정이 없다. 판별 근거로 읽은 `Paywall` 과 `CheckoutForm` 은 수정 후보가 아니다. 변경 대상은 `scripts/smoke.mjs` 하나로 후보가 단일하다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(unit 몫) · unit scripts/smoke-lib.test.mjs (dev 조각은 `dev`로 판별하고 `paidStepPlan("dev")` 는 `{ run: true, record: null }` 이다. 건너뜀 0건이면 `3/3 통과` 한 줄에 종료 코드 0). 개발 서버를 띄운 실측(integration)은 Batch 3 몫이라 이 batch 에서는 미실행<br>V2 충족 · unit scripts/smoke-lib.test.mjs (dev 조각은 dev, 결제창 조각은 portone, 두 신호가 함께 있으면 unknown, 빈 문자열은 unknown. `paidStepPlan("unknown")` 은 `{ run: true, record: "fail" }`)<br>V3 충족(unit 몫) · unit scripts/smoke-lib.test.mjs (`paidStepPlan("portone")` 은 `{ run: false, record: "skip" }`. SKIP 한 줄. 통과 3에 건너뜀 1이면 `3/3 통과, 1건 건너뜀` 에 종료 코드 0. 실패가 섞이면 종료 코드 1). `smoke.mjs` 연결(integration)은 Batch 2 몫이라 미실행<br>게이트 래퍼 `GATE_VERIFY_RESULT=green` (checks=5 sha=95ff21d) | skip: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다. 변경은 신규 파일 둘뿐이라 기존 export 의 signature·이름을 바꾼 것이 없다. 신규 export 4개(`detectPaymentMode`·`paidStepPlan`·`formatSkipLine`·`summarizeResults`)의 호출자는 아직 이 테스트뿐이다(`smoke.mjs` 연결은 Batch 2) | 판별자 `grep -c 'dev === portone' scripts/smoke-lib.mjs` = 1.<br>변이 1(`dev === portone` 을 `!dev && !portone` 으로 바꿈. 판별자 `grep -c '!dev && !portone'` = 1)만 적용해 래퍼 실행 → red (`corepack pnpm test` 에서 Tests 1 failed / 513 passed). 「개발용 안내와 구매자 정보 입력 칸이 함께 있으면 unknown 이 나온다」가 `expected 'dev' to be 'unknown'` 으로 실패.<br>변이 1에 변이 2(`results.length - skipped` 를 `results.length` 로 바꿈. 판별자 `const ran = results.length;` 1건)를 더해 적용 → red (Tests 3 failed / 511 passed). 위 1건에 「건너뛴 단계는 분모와 실패에서 빠지고 건너뜀 개수가 따로 붙는다」·「실패가 하나라도 있으면 건너뜀이 있어도 종료 코드가 1 이다」가 더해졌다(`1/2 통과` 기대에 `2/3 통과`).<br>둘 다 Edit 으로 되돌린 뒤 판별자 `dev === portone` 1건·`results.length - skipped` 1건을 확인했고 래퍼가 green 으로 돌아왔다 | - 테스트: scripts/smoke-lib.test.mjs ← V1·V2·V3 — 케이스 11개 / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 6<br>- 테스트 이름: 제목 11개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응. 다만 「SKIP 표시 뒤에 단계 이름과 사유가 한 줄로 나온다」는 V3 원문이 요구하는 출력 표식이라 화면 동작으로 셌고 결함 종류 대응이 느슨하다. 합계의 「건너뛴 단계는 분모와 실패에서 빠지고 건너뜀 개수가 따로 붙는다」는 개수 집계라 경계값으로 셌다<br>- 주석 문체: 직역·의인화·자리 0건 (smoke-lib.mjs 주석의 「가린다」는 「판별한다」로 고침) |
| 2 | V3 미충족(not-yet) · integration 미실행 — 서버 실측은 사람 몫. 포트원 테스트 키 프리뷰나 개발 서버에서 `node scripts/smoke.mjs <주소>` 를 돌려 `SKIP  유료 리포트` 줄과 합계의 `건너뜀` 을 봐야 한다<br>무인에서 확인한 범위는 셋이다. `node --check scripts/smoke.mjs` 통과. 게이트 래퍼 `GATE_VERIFY_RESULT=green` (checks=5 sha=9500493). `git diff -w -- scripts/smoke.mjs` 대조로 개발용 경로의 `check()` 호출 줄이 바뀐 것 0건. [8-4] 에 더해진 줄은 `if (await shouldRunPaidStep(page, "유료 리포트")) {` 와 닫는 `}` 둘뿐이고 합계 3줄만 `summarizeResults` 호출로 바뀌었다<br>V1 은 Batch 3 integration 몫이라 이 batch 에서 판정하지 않는다. V2 의 "unknown 이면 건너뛰지 않고 실패" 판정은 Batch 1 unit 에 있다. 이 batch 는 `record` 가 `fail` 이면 `check` 로 실패를 남기고 `plan.run` 을 그대로 돌려주는 연결만 했다 | skip: `scripts/smoke.mjs` 는 진입점 스크립트라 export 가 없다. 더한 `skip`·`shouldRunPaidStep` 도 파일 안에서만 쓴다. `smoke-lib.mjs` 의 export 4개는 불러 쓰기만 했고 signature 와 이름을 바꾸지 않았다. 공용 심볼 변경이 없다 | 해당 없음 — 이 batch 는 단위 테스트로 잡히는 판정을 새로 쓰지 않았다. 판정(`detectPaymentMode`·`paidStepPlan`·`summarizeResults`)은 Batch 1 의 `smoke-lib.mjs` 에 있고 그쪽 revert-to-red 는 1행에 적었다.<br>대신 `node --check scripts/smoke.mjs` 통과와 `git diff -w` 대조를 적는다. 블록 안에서만 쓰는 변수(`locked`·`openButton`·`slowUnlock`·`unlocking`·`unlockedReport`)는 블록 밖 참조가 0건이다 | - 테스트: 미작성 — 이 batch 가 새로 쓰거나 고친 판정이 없다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)에 닿는 판정은 Batch 1 의 순수 함수와 `scripts/smoke-lib.test.mjs` 에 있다. 여기서는 그 함수를 부르고 반환값에 따라 블록을 감쌀 뿐이다. `smoke.mjs` 는 import 하는 순간 브라우저를 띄우고 프로세스를 끝내 단위 테스트로 부를 수 없다<br>- 테스트 이름: 새 제목 0개, 대조할 것 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (smoke.mjs 에 더한 주석 4줄 대조) |
| 3 | V1 미충족(not-yet) · integration 미실행 — 서버 실측은 사람 몫. 개발용 어댑터로 `corepack pnpm dev` 를 띄우고 base `95ff21d` 와 이 브랜치에서 `node scripts/smoke.mjs http://localhost:3000` 을 한 번씩 돌려 둘 다 `N/N 통과`(같은 N)에 `SKIP` 줄 0개이고 「유료 리포트」·「궁합 열기」 검사 줄이 그대로 나오는지 봐야 한다. 통과 개수는 PR 본문에 적는다<br>무인에서 확인한 범위는 셋이다. `node --check scripts/smoke.mjs` 통과. 게이트 래퍼 `GATE_VERIFY_RESULT=green` (checks=5 sha=df0fa94). `git diff -w -- scripts/smoke.mjs` 대조로 개발용 경로의 `check()` 줄이 바뀐 것 0건. 더해진 줄은 `if (await shouldRunPaidStep(page, "궁합 열기")) {` 와 닫는 `}` 둘뿐이다. `lockedMatch` 를 읽는 검사 4개는 블록 밖에 그대로 있고 판별은 그 뒤 동의 칸 체크 전에 부른다<br>`matchBody` 가 나오는 10줄(선언 1줄 포함)은 모두 블록 안(L227-L264)에 있다. 뒤의 [6-2] 는 `page.url()` 과 `resultUrl` 만 쓴다<br>V3 의 `SKIP  궁합 열기` 출력은 포트원 화면 실측이 필요해 이 batch 에서 판정하지 않는다(사람 몫) | skip: `scripts/smoke.mjs` 는 진입점 스크립트라 export 가 없다. 이 batch 는 기존 `shouldRunPaidStep` 호출을 한 군데 더했을 뿐이고 `smoke-lib.mjs` 의 export 4개는 signature 와 이름을 바꾸지 않았다. 공용 심볼 변경이 없다 | 해당 없음 — 이 batch 는 단위 테스트로 잡히는 판정을 새로 쓰지 않았다. 판정(`detectPaymentMode`·`paidStepPlan`·`summarizeResults`)은 Batch 1 의 `smoke-lib.mjs` 에 있고 그쪽 revert-to-red 는 1행에 적었다.<br>대신 `node --check scripts/smoke.mjs` 통과와 `git diff -w` 대조를 적는다. 블록 안에서만 쓰는 변수 `matchBody` 는 블록 밖 참조가 0건이다 | - 테스트: 미작성 — 이 batch 가 새로 쓰거나 고친 판정이 없다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)에 닿는 판정은 Batch 1 의 순수 함수와 `scripts/smoke-lib.test.mjs` 에 있다. 여기서는 `shouldRunPaidStep` 반환값으로 기존 검사들을 감쌀 뿐이다. `smoke.mjs` 는 import 하는 순간 브라우저를 띄우고 프로세스를 끝내 단위 테스트로 부를 수 없다<br>- 테스트 이름: 새 제목 0개, 대조할 것 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 (이 batch 가 새로 쓴 주석 0줄. 블록 안으로 들여쓰기만 바뀐 기존 주석 6개는 그대로) |

리뷰 수정(1회차): 독립 리뷰 지적 4건을 `scripts/smoke-lib.mjs`·`scripts/smoke-lib.test.mjs`·`scripts/smoke.mjs` 안에서 고쳤다. (1) `smoke.mjs` 의 `skip()` 이 `{ name, ok: true, skipped: true, detail }` 을 직접 만들어 `skipped: true` 를 지워도 단위 테스트가 통과하고 SKIP 이 분모에 들어가 통과로 셌다. `smoke-lib.mjs` 에 `skipResult(name, detail)` 를 export 로 더하고 `skip()` 은 `results.push(skipResult(name, detail))` 로 바꿨다. 합계 describe 의 자체 `skip` 헬퍼는 없애고 `skipResult` 를 `summarizeResults` 에 넣는다. (2) `formatSkipLine` 테스트가 구현 템플릿 전체를 `toBe` 로 되옮겨 고정하던 것을, 줄이 `SKIP` 표시로 시작하고(`/^\s*SKIP\s/`) 단계 이름과 사유를 담으며 줄바꿈이 없다는 단언으로 바꿨다. (3) 포트원 설정이 일부 빠진 배포(`blockedAdapter`)도 정상 포트원 화면과 HTML 이 같아 `portone` 으로 읽히므로, `shouldRunPaidStep` 이 넘기는 사유를 "결제창 방식 화면이라 건너뜀 (포트원 설정이 일부 빠진 배포도 같은 화면이니 설정은 따로 확인)" 으로 고쳐 SKIP 줄만 보고도 알 수 있게 했다. (4) `smoke-lib.mjs` 주석 네 곳을 정정했다. 구매자 정보 칸은 결제창 방식 화면(`live` 참)이면 그려지고 설정이 빠진 배포도 같다는 점, 실제 호출이 `main` 전체의 `innerHTML` 이라 다른 구획에 같은 문구나 id 가 생기면 판별이 흔들린다는 점, `unknown` 은 돌리면서 실패를 남기므로 "무엇을 기록으로 남길지"로 고친 점, 합계 주석을 시점 의존 표현 대신 "`N/N 통과` 한 줄이다"로 고친 점이다. 검증: 게이트 래퍼 `GATE_VERIFY_RESULT=green` (checks=5 sha=fdecead). `node --check scripts/smoke.mjs` 통과. `git diff -w 95ff21d -- scripts/smoke.mjs` 대조로 개발용 경로의 `check()` 호출 줄이 바뀐 것 0건이고 지워진 줄은 옛 합계 3줄뿐이다. revert-to-red: 판별자 `grep -c "skipped: true" scripts/smoke-lib.mjs` 가 1이었다. Edit 으로 `skipResult` 의 `skipped: true` 를 지워 0으로 만든 뒤 래퍼를 돌리니 red (`corepack pnpm test` 에서 Tests 2 failed / 512 passed). 「건너뛴 단계는 분모와 실패에서 빠지고 건너뜀 개수가 따로 붙는다」와 「실패가 하나라도 있으면 건너뜀이 있어도 종료 코드가 1 이다」 둘이 빨개졌고 뒤쪽은 `1/2 통과, 1건 건너뜀` 기대에 `2/3 통과` 가 나왔다. Edit 으로 되돌려 판별자 1을 확인하고 래퍼가 green 으로 돌아왔다. graphify skip: 신규 export `skipResult` 하나를 더했을 뿐 기존 export 의 signature·이름을 바꾸지 않았다. 호출자는 `smoke.mjs` 와 그 단위 테스트 둘이고 `.planning/graphify-out/graph.json` 이 이 worktree 에 없다. 테스트: scripts/smoke-lib.test.mjs ← V3 — 케이스 11개(수 변동 없음) / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 6. 테스트 이름: 바꾼 제목 1개 포함 제목 11개 대조, 걸린 것 없음. 케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응이다. 「SKIP 표시로 시작하고 단계 이름과 사유가 담긴 한 줄이 나온다」는 단언 넷이 모두 같은 결과(SKIP 한 줄의 모양)를 보므로 한 시나리오로 뒀다. 주석 문체: 직역·의인화·자리 0건 (smoke-lib.mjs 주석 4곳과 smoke.mjs 사유 문구 대조).

## N. Notes

- 선례 패턴: `scripts/i18n/check-locale.mjs`(export 와 `process.argv[1] === fileURLToPath(import.meta.url)` 가드)와 `scripts/i18n/check-locale.test.mjs`. 이 task 의 `smoke-lib.mjs` 는 직접 실행하는 파일이 아니라 가드가 필요 없다.
- AGENTS.md 「검증」과 `docs/conventions.md` 5절은 "vitest 설정 파일 없이"라고 적었지만 루트에 `vitest.config.ts`(alias `@`)가 있다. 기본 include 라서 이 task 에는 영향이 없다. 문서 갱신은 이 task 에서 하지 않는다(`/document-release` 몫이다).
- 후속으로 사람이 정할 것이 둘 있다. AGENTS.md 연기 테스트 줄에 "포트원 키가 있는 프리뷰에서는 결제 단계가 `SKIP` 으로 나오고 합계에 `건너뜀`이 붙는다" 한 줄을 더할지. 포트원 화면을 실측한 뒤 [8-4] 앞쪽 안내 문구 검사를 포트원 화면에서도 돌리도록 SKIP 범위를 좁힐지.
- 무인 환경 제약: 이 문서를 실행하는 워커는 dev 서버와 Playwright 실행이 허용되지 않는다. V1 과 V3(integration)의 실측 기록은 PR 본문 확인 표의 사람 확인 칸에 `미확인` 으로 남긴다.
- 착수 지점: 95ff21d
