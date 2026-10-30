<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-30
last-reviewed: 2026-10-30
status: draft
epic-key: global-launch
task-id: TASK-11
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-11 영어판 배포 체크리스트와 배포 준비 판정, 연기 테스트의 EU·영국 모드

## 판정 요약

- 만드는 것: (1) `launch-checklist.ts` 의 `parseLaunchChecklist`·`checkLaunchReadiness` 몸체와 단위 테스트. 아홉 항목이 모두 `미확인` 인 `deploy-checklist.md`. (2) 연기 테스트의 `--eu-uk` 모드와 비파괴 확인 모드 둘(로케일 없는 주소 이동 비교, 로케일 en 첫 화면). 센 수 집계와 끝 두 줄과 종료 코드 판정은 `scripts/smoke-lib.mjs` 순수 함수로 빼서 단위 테스트한다.
- 지금 판정할 것:
  - V3 를 둘로 나눈다. 판정 로직(EU 대조에 결제 버튼이 있으면 종료 코드 1, 끝 두 줄 꼴)은 단위 테스트로 고정한다. 실서버 두 실행(종료 코드 0 과 일부러 넣은 1)은 검증 배포에서 사람이 돌려 PR 본문에 붙인다. 무인 워커는 dev 서버를 길게 띄우기 어렵다. task V3 원문(로컬 서버 실행 출력을 PR 본문에 적는다)과 다르게 가므로 승인이 필요하다.
  - 연기 테스트 인자 꼴. 기존 모드는 `node scripts/smoke.mjs [베이스URL]`(위치 인자)이고 task 는 `--base-url <URL> --eu-uk` 를 말한다. 기존 모드의 인자와 출력을 바꾸지 않는다. `--` 플래그가 하나라도 있을 때만 새 모드로 들어간다.
  - `--result-id`·`--match-id` 를 뺄 때의 픽스처 생성. 서버에 픽스처 전용 경로가 없다. 기존 smoke.mjs 의 `[4] 결과 생성`부터 궁합 결과 이동까지(약 182~250행) 브라우저 흐름을 함수로 추출해 쓰는 것으로 가정했다. 추출이 기존 출력 줄 순서를 흔들면 새 모드 쪽에 복제한다.
  - 체크리스트 근거 칸에 어느 TC 서명을 둘지. 008 은 `영어판 켜기 배포` 에 둔다. 012·039·043·051 은 `검증 배포 확인` 에 둔다. 044 는 `90일 해외 결제 건수` 에 둔다. task N절의 서명 시점으로 배정했다. TC 별 의미(테스트 계획)는 입력에 없어 이 배정은 가정이다.
  - `.mjs` 가 TS 를 import 할 수 없다. `EU_UK_COUNTRY_CODES`·`TEST_COUNTRY_HEADER`·결제 버튼 선택자를 `smoke-lib.mjs` 에 값으로 옮긴다. 단위 테스트가 `apps/web/lib/geo/*.ts` 와 `sale-screens.tsx` 의 값과 같음을 묶는다.
- 남은 위험: V3 실서버 실행은 PR 본문 증빙이라 무인 게이트가 받지 못한다(사람 몫). `count-purchases-by-channel` 진입점은 `apps/web/scripts` 가 아니라 저장소 뿌리 `scripts/ops/count-purchases-by-channel.mjs` 에 있다(TASK-5 산출, 구현 중 `git ls-files` 로 확인). 체크리스트 90일 행에 이 경로와 `--channel eximbay` 를 적었다. 시험 나라 헤더와 EU 대조는 검증 배포에서만 의미가 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V3 실서버 두 실행(종료 코드 0 과 일부러 넣은 1)의 출력 | 사람(검증 배포 운영자) | 검증 배포에서 `--eu-uk` 를 돌려 PR 본문에 출력 두 개를 붙인다 |
| TC 008·012·039·043·044·051 의 항목 배정 | 승인자 | 위 가정이 맞는지 확인하거나 테스트 계획 근거를 알려 준다 |

## 1. 가정·전제

- A1: `parseLaunchChecklist` 는 `| 항목 | 상태 | 확인 시각 | 근거 |` 표의 데이터 행만 읽는다. 첫 칸이 `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 에 있는 행만 항목으로 본다. 같은 이름이 여럿이면 첫 행을 취한다. 근거 칸에는 `|` 를 쓰지 않는다(쓰면 칸이 밀린다). 반환은 상수 순서다. 아홉 항목 중 하나라도 없으면 `Error` 를 던진다(조용히 빈 항목을 만들지 않는다).
- A2: 상태 칸이 세 값(`확인됨`·`해당 없음`·`미확인`) 밖이면 던진다. 확인 시각은 빈 칸이면 `null` 이다. 값이 있으면 `parseIsoWithOffset` 로 읽는다(`apps/web/server/time.ts`. 오프셋 없는 값은 `IsoOffsetError`). `new Date(raw)` 를 쓰지 않으므로 `TZ` 에 기대지 않는다.
- A3: `checkLaunchReadiness` 는 앞 일곱 항목이 모두 상태 `확인됨` 이고 `confirmedAt !== null` 이며 `confirmedAt.getTime() < launchAt.getTime()` 일 때만 ready 다. 같은 시각은 앞서지 않는다. `해당 없음` 은 ready 로 세지 않는다(ADR-0015 2절 "모두 확인됨"). 입력에 없는 항목도 막는 항목에 든다. `blocking` 은 상수 순서다.
- A4: 새 화면이 없다. 컨테이너 대안 판단은 해당 없음.
- A5: 연기 테스트 새 모드는 브라우저 없이 `fetch` 로 HTML 을 읽는다(서버 렌더 HTML 의 `data-ux-key` 속성 수를 센다). `smoke.mjs` 앞부분에서 분기하므로 새 모드는 브라우저를 기동하지 않는다. 경로는 스위치가 켜진 빌드 기준 `/{ko|en}/result/{id}`, `/{locale}/match/{id}`, luck-deep·match-deep 결제 화면은 결과·궁합 페이지 안의 결제 폼(`#paywall`)이라 같은 두 주소다(구현 중 고침 — `/checkout` 은 한국어 올해·이번 주 상세이고 en 에서 404). 스위치가 켜지면 ko 도 `/ko` 접두어를 쓴다(`apps/web/i18n/config.ts` `localePath`).
- A6: 대조는 US(en)와 KR(ko) 각각 같은 네 페이지를 요청한다. 모두 200 이고 결제 요소 수가 1 이상이어야 `control_payment_elements_ok=true` 다. 응답이 200 이 아니거나 요청이 실패한 관측은 EU 쪽이면 종료 코드 1 이다. 대조 쪽이면 `false` 다(조용히 0 으로 세지 않는다).
- A7: ADR-0015 3절 a) 의 "결제 시작 거절" 확인은 서버 액션이라 curl 과 fetch 로 재현되지 않는다(AGENTS.md 검증 절). 이 모드는 결제창을 여는 요소 수만 본다. 결제 시작 거절은 TASK-5·10 의 단위·화면 테스트가 지킨다.
- A8: `.github/**` 에 아무것도 더하지 않는다. CI 환경 값(`GLOBAL_LAUNCH`·`ALLOW_TEST_COUNTRY`·`PORTONE_EXIMBAY_CHANNEL_KEY`)을 job 에 넣지 않는다. 단위 테스트는 `TZ` 를 가정하지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/scripts/lib/launch-checklist.ts` | 수정 | 스텁의 `parseLaunchChecklist`·`checkLaunchReadiness` 몸체. 타입과 상수는 그대로 | read |
| `apps/web/scripts/lib/launch-checklist.test.ts` | 신규 | V2. acceptance 밖이라 CIC-0001 명령에서 돈다. 실제 `deploy-checklist.md` 를 읽는다 | read |
| `.planning/epics/global-launch/deploy-checklist.md` | 신규 | 아홉 항목 표(모두 `미확인`)와 배포 순서 1~6·롤백·90일 셈 절차·TC 서명 값 | read |
| `scripts/smoke-lib.mjs` | 수정 | 인자 분류·EU·영국 대상 목록·결제 요소 센 수·끝 두 줄·종료 코드·이동 비교·en 첫 화면 판정 순수 함수 더하기. 기존 함수는 그대로 | read |
| `scripts/smoke-lib.test.mjs` | 수정 | 위 순수 함수 테스트와 앱 값과의 동일성 묶기. 기존 테스트는 그대로 | read |
| `scripts/smoke.mjs` | 수정 | 앞부분 모드 분기와 새 모드 실행 함수. 기존 모드 코드와 출력은 그대로 | read |
| `apps/web/server/time.ts` | 읽기만 | `parseIsoWithOffset` 위치 확인 | qmd |
| `apps/web/lib/geo/sale-region.ts` | 읽기만 | `EU_UK_COUNTRY_CODES` 38개 정의. 값 동일성 테스트가 읽는다 | read |
| `apps/web/lib/geo/access-country.ts` | 읽기만 | `TEST_COUNTRY_HEADER` 정의 | read |
| `apps/web/components/global-launch/__tests__/sale-screens.tsx` | 읽기만 | `payButtonCount` 선택자 두 개를 정본으로 삼는다 | read |
| `integration_test/acceptance/global-launch/launch-checklist.test.ts` | 읽기만 | V1 의 TC-global-launch-007. 고치지 않는다(QA 몫) | read |

**손대지 말 것**: 기존 `smoke.mjs` 모드의 인자와 출력(위치 인자 `BASE`, `통과`·`실패`·`SKIP` 줄, 합계 줄). `smoke-lib.mjs` 의 기존 export 다섯. `.planning/epics/open-to-unlock/deploy-checklist.md`. `.github/**`. acceptance 테스트 파일. `apps/web/server/time.ts`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 배포 준비 판정 몸체와 영어판 배포 체크리스트 | `apps/web/scripts/lib/launch-checklist.ts`, `apps/web/scripts/lib/launch-checklist.test.ts`, `.planning/epics/global-launch/deploy-checklist.md` | 새 테스트 `apps/web/scripts/lib/launch-checklist.test.ts`(판정 순서·같은 시각 경계·null 빈값 결함 종류가 걸린다). `gate_verify.sh` |
| 2 | 연기 테스트 EU·영국 모드와 비파괴 확인 모드 | `scripts/smoke-lib.mjs`, `scripts/smoke-lib.test.mjs`, `scripts/smoke.mjs` | 새 테스트 `scripts/smoke-lib.test.mjs`(집계 경계·판정 순서). `gate_verify.sh` |

### Batch 1 상세

바꿀 것:
- `launch-checklist.ts`: `import { parseIsoWithOffset } from "../../server/time"`(상대 경로. 스크립트가 `@/` 별칭 없이도 돈다). 표 읽기는 줄 단위로 `|` 로 나눈다. 앞뒤 빈 칸을 버린 뒤 첫 칸이 항목 이름인 줄만 쓴다. 칸이 넷 미만이면 던진다. 근거는 넷째 칸 이후를 `|` 로 다시 이어 trim 한 값이다. `checkLaunchReadiness` 는 A3.
- `launch-checklist.test.ts`(vitest, `// @vitest-environment node`): 저장소 뿌리는 `fileURLToPath(import.meta.url)` 에서 네 단계 위로 풀어 `.planning/epics/global-launch/deploy-checklist.md` 를 `readFileSync` 한다. 테스트의 `node:fs` 사용은 운영 Worker 코드가 아니라 괜찮다.
- `deploy-checklist.md`: open-to-unlock 판 꼴을 따르되 그 파일은 고치지 않는다. 절 구성은 다음과 같다. 1 쓰는 법(시각은 ISO 8601 과 오프셋, 상태 세 값, 비밀 값 금지, 처음엔 모두 `미확인`). 2 표(항목 | 상태 | 확인 시각 | 근거. 아홉 행. 확인 시각은 빈 칸). 3 배포 순서 1~6(ADR-0015 2절). 4 배포 전 확인 셋(`ALLOW_TEST_COUNTRY` 없음 / `PORTONE_EXIMBAY_CHANNEL_KEY` 운영 키 등록 / `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n`). 5 롤백(`GLOBAL_LAUNCH` 를 뺀 빌드를 다시 낸다. 이관 칸은 지우지 않는다). 6 90일 셈(영어판 연 날을 1일로 쳐 KST 로 센다. `count-purchases-by-channel --channel eximbay` 출력과 포트원 콘솔 대조. 운영자 테스트 결제를 뺀다). 7 모델 검수 대상(`apps/web/i18n/en/*.json` / `GLOBAL.en.json` / `global-en-clauses.json` / 무료 결과·궁합·리포트 영어 문장 원천은 TASK-7 PR 이 적은 파일을 워커가 확인해 적는다 / 화면 명세 3절 표). 표의 근거 칸에는 항목별로 적을 값(task 6절 그대로)을 적는다. 표 안 근거 칸에는 `|` 를 쓰지 않는다. 다른 절 표의 첫 칸에는 항목 이름을 쓰지 않는다.
- 근거 칸 서명 값: `검증 배포 확인` 에 TC-global-launch-012·039·043·051(미리보기 주소, 커밋 sha, `--eu-uk` 끝 두 줄, XX·T1 두 값, 결제창 금액 `US$1.99`). `영어판 켜기 배포` 에 TC-global-launch-008(배포 커밋 sha, `english_launched_at`, 배포 뒤 연기 테스트 결과). `90일 해외 결제 건수` 에 TC-global-launch-044(셈한 날 KST, 두 건수, 뺀 테스트 결제 id, 최종 건수). 이 여섯 ID 는 각각 근거 칸 설명에 한 번 이상 든다.

테스트 이름(한글):
- `실제 deploy-checklist.md 가 아홉 항목을 상수 순서로 읽는다`
- `실제 deploy-checklist.md 의 아홉 항목은 모두 미확인이고 확인 시각이 null 이다`
- `device_manual TC 여섯 ID 가 근거 칸 설명에 각각 한 번 이상 든다`(`TC-global-launch-008`·`012`·`039`·`043`·`044`·`051`. 아홉 근거 칸을 이은 글에서 센다)
- `확인 시각이 빈 칸이면 null 이고 오프셋 있는 값은 그 순간으로 읽는다`(`2026-11-09T09:00:00+09:00` 는 `2026-11-09T00:00:00.000Z`)
- `오프셋 없는 시각이나 세 값 밖의 상태는 던진다`
- `항목이 하나 빠진 표는 던진다`
- `앞 일곱 항목이 켜기 시각보다 앞서 확인됨이면 ready 다`
- `켜기 시각과 같은 확인 시각은 앞서지 않아 막는다`(1ms 앞은 ready 이고 같은 시각은 막는다)
- `미확인이거나 해당 없음인 앞 일곱 항목은 상수 순서로 막는다`
- `뒤 두 항목이 미확인이어도 ready 판정에 영향이 없다`

자가검증 칸: 항목 이름이 상수와 같은지. `rg -c "TC-global-launch-0(08|12|39|43|44|51)" .planning/epics/global-launch/deploy-checklist.md` 가 0 이 아닌지. 상태와 시각 칸이 전부 `미확인`·빈 칸인지. `.github/**` 변경이 없는지.

### Batch 2 상세

`scripts/smoke-lib.mjs` 에 순수 함수를 export 로 더한다.
- 상수: `EU_UK_COUNTRY_CODES`(38개. `sale-region.ts` 와 같은 순서). `TEST_COUNTRY_HEADER = "x-crossfate-test-country"`. `PAY_BUTTON_KEY_PATTERNS`(두 선택자 `[data-ux-key="ux.open_to_unlock.04.pay_button"]` 와 `[data-ux-key$=".buy_button"]` 를 HTML 속성 정규식으로 옮긴 것).
- `parseSmokeArgs(argv)`: `argv.slice(2)` 에 `--` 로 시작하는 낱말이 없으면 `{ mode: "legacy", base: argv[2] ?? "http://localhost:4310" }` 를 낸다. 있으면 `--base-url`(필수. 없으면 `{ error }`)과 모드 플래그 하나(`--eu-uk` | `--locale-redirect` | `--en-first-screen`. 둘 이상이거나 없으면 `{ error }`)를 읽는다. 선택 인자는 `--result-id`·`--match-id`·`--path`(로케일 없는 주소. 기본 `/birth`)다.
- `buildEuUkTargets({ resultId, matchId })`: 38 국가 × `["en","ko"]` × 네 페이지 = 304건 `{ kind: "eu_uk", country, locale, page, path }`. `buildControlTargets(ids)`: US(en)와 KR(ko) × 네 페이지 = 8건 `kind: "control"`.
- `countPayElements(html)`: 위 두 패턴의 일치 수 합.
- `tallyEuUkObservations(observations)`: 관측 `{ kind, country, locale, page, status, payElements }` 를 받아 `{ euUkPaymentWindowOpened, controlPaymentElementsOk, failures, tail, exitCode }` 를 낸다. `euUkPaymentWindowOpened` 는 EU 관측 결제 요소 수의 합이다. 200 이 아니거나 `status` 가 `null`(요청 실패)인 EU 관측은 `failures` 에 들어 종료 코드 1 이다. 대조 관측은 모두 200 이고 `payElements >= 1` 이어야 true 다. `tail` 은 `eu_uk_payment_window_opened=<수>` 와 `control_payment_elements_ok=<true|false>` 정확히 두 줄이며 출력의 마지막 두 줄이다. 종료 코드는 앞 값이 0 이 아니거나 뒤 값이 false 이거나 실패가 있으면 1 이다.
- `compareRedirects(a, b)`: 관측 `{ status, location }` 두 개(Accept-Language `ko-KR` 와 `en-US`). 둘 다 3xx 이고 `location` 이 서로 다르면 `{ ok: true }` 다. 같거나 3xx 가 아니면 `{ ok: false, reason }` 다.
- `checkEnFirstScreen({ status, html })`: 200 이고 `<html` 태그에 `lang="en"` 이 있으면 ok.

`smoke.mjs` 변경:
- 최상단 `BASE = process.argv[2] ?? ...` 줄 앞에서 `parseSmokeArgs(process.argv)` 를 부른다. `mode !== "legacy"` 이면 새 모드 함수 `runGlobalMode(args)` 를 실행하고 `process.exit(code)` 한다. 기존 모드 경로는 `BASE` 와 그 뒤 모든 줄을 그대로 둔다. 새 모드는 `launch()` 를 부르지 않는다. 픽스처 생성(`--result-id`·`--match-id` 를 뺀 경우)에만 브라우저를 띄운다.
- 요청은 `fetch(url, { headers: { [TEST_COUNTRY_HEADER]: country, "accept-language": locale }, redirect: "manual" })` 다. `--eu-uk` 는 대상마다 요청해 `countPayElements` 를 구한다. 관측을 `tallyEuUkObservations` 에 넘겨 `tail` 두 줄을 출력의 끝에 낸다. `--locale-redirect` 는 `--path` 를 `ko-KR`·`en-US` 두 `accept-language` 로 연속 요청해 `compareRedirects` 로 본다(시험 나라 헤더는 쓰지 않는다. 운영에서 읽히지 않는다). `--en-first-screen` 은 `{base}/en` 을 요청해 `checkEnFirstScreen` 으로 본다. 출력 줄은 기존 `check` 줄 꼴(`통과`·`실패`)과 같게 낸다.
- 새 모드는 구매나 삭제 같은 쓰기 요청을 보내지 않는다(픽스처 생성만 예외이며 검증 배포의 임시 DB 에서만 쓴다).

테스트 이름(`scripts/smoke-lib.test.mjs` 에 describe 추가):
- `EU_UK_COUNTRY_CODES 가 sale-region.ts 의 38개와 같은 순서로 같다`(vitest 가 TS 를 import)
- `TEST_COUNTRY_HEADER 가 access-country.ts 값과 같다`
- `결제 요소 선택자 두 개가 sale-screens.tsx payButtonCount 의 선택자 글자와 같다`(소스 문자열에서 읽어 비교)
- `EU 대상은 38개 × en·ko × 네 페이지 304건이고 대조는 8건이다`
- `인자가 위치 하나뿐이면 기존 모드 인자 그대로 읽는다`
- `--base-url 이 없거나 모드가 둘이면 오류를 낸다`
- `EU 관측의 결제 요소 합이 0 이고 대조가 모두 1 이상이면 끝 두 줄이 0·true 이고 종료 코드 0 이다`
- `EU 관측 하나에 결제 요소가 1 이면 eu_uk_payment_window_opened=1 이고 종료 코드 1 이다`(V3 의 일부러 넣은 실행을 고정)
- `대조 관측 하나가 결제 요소 0 이면 control_payment_elements_ok=false 이고 종료 코드 1 이다`
- `EU 관측이 200 이 아니거나 요청 실패면 종료 코드 1 이다`
- `끝 두 줄은 tail 배열 마지막 두 줄이며 다른 글이 끼지 않는다`
- `로케일 없는 주소 이동이 Accept-Language 마다 달라야 통과하고 같거나 3xx 가 아니면 실패다`
- `en 첫 화면은 200 이고 html lang="en" 일 때만 통과한다`

자가검증 칸: 기존 `smoke-lib.test.mjs` 케이스가 그대로 통과하는지(기존 export 를 안 바꿈). `smoke.mjs` 위치 인자 모드의 출력 줄이 바뀌지 않았는지(diff 에서 기존 줄 수정 0). 새 모드가 브라우저를 부르지 않는지.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `integration_test/acceptance/global-launch/launch-checklist.test.ts` 의 TC-global-launch-007 셋(a ready, b 모델 검수 같은 시각, c 운영자 훑어봄 미확인). 몸체가 채워지면 `TZ=UTC` 에서 통과 | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-007"` 이 `TZ=UTC` 에서 통과한다(픽스처 (a) ready, (b) 같은 시각 `모델 검수` blocking, (c) `운영자 훑어봄` blocking). |
| V2 | 1 | unit | `launch-checklist.test.ts` 가 실제 `deploy-checklist.md` 를 `parseLaunchChecklist` 로 읽어 상수 순서와 `미확인`·`confirmedAt` null 을 단언 | `deploy-checklist.md` 를 `parseLaunchChecklist` 로 읽는 단위 테스트가 아홉 항목을 `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 순서로, 모두 `미확인`·`confirmedAt` null 로 읽고 CIC-0001 테스트 명령에서 통과한다. |
| V2 | 1 | static | 근거 칸의 TC 여섯 ID 를 `rg -c "TC-global-launch-0(08\|12\|39\|43\|44\|51)" .planning/epics/global-launch/deploy-checklist.md` 와 단위 테스트의 ID 별 한 번 이상 단언으로 받는다 | 체크리스트에 device_manual TC 여섯(008·012·039·043·044·051)의 ID 가 근거 칸 설명에 각각 한 번 이상 든다(`rg -c "TC-global-launch-0(08\|12\|39\|43\|44\|51)" .planning/epics/global-launch/deploy-checklist.md`). |
| V3 | 2 | unit | `smoke-lib.test.mjs` 의 집계 테스트. 정상 관측은 끝 두 줄 `eu_uk_payment_window_opened=0`·`control_payment_elements_ok=true` 와 종료 코드 0 이다. EU 관측에 결제 요소 1 을 넣으면 종료 코드 1 이다 | 결제 버튼이 있는 페이지를 일부러 EU 로 대조에 넣은 실행이 종료 코드 1 이다. |
| V3 | 2 | static | 실서버 실행. 검증 배포(또는 로컬 `GLOBAL_LAUNCH=on ALLOW_TEST_COUNTRY=1` 서버)에서 `node scripts/smoke.mjs --base-url <주소> --eu-uk` 를 돌려 끝 두 줄과 종료 코드를 PR 본문에 붙인다. 일부러 넣은 실행은 결제 버튼이 있는 대조 페이지를 EU 목록에 한 건 섞은 임시 실행이다. 사람이 돌린다 | 로컬 `next start`(또는 OpenNext 미리보기)를 `GLOBAL_LAUNCH=on ALLOW_TEST_COUNTRY=1` 로 띄우고 `node scripts/smoke.mjs --base-url <로컬 주소> --eu-uk` 를 돌린 끝 두 줄이 `eu_uk_payment_window_opened=0`·`control_payment_elements_ok=true` 이고 종료 코드 0 이다. 두 실행 출력을 PR 본문에 적는다. |
| V4 | 1, 2 | static | `gate_verify.sh --base origin/feat/global-launch-TASK-10` 한 줄(CIC-0001 다섯 명령과 base 대비 회귀 비교). `.github/**` 변경 없음은 diff 이름 목록으로 확인 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고 CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다. `git diff --name-only origin/epic/global-launch...HEAD` 에 `.github/**` 가 없다. |

게이트와 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/global-launch-TASK-10` 한 줄로만 돈다.

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in. `launch-checklist.ts` 의 export 는 이 스텁과 acceptance 테스트가 쓴다. 시그니처를 바꾸지 않고 몸체만 채우므로 호환성 문제가 없다. `smoke-lib.mjs` 의 기존 export 는 `smoke.mjs` 와 기존 테스트가 쓴다. 기존 export 를 건드리지 않고 더하기만 한다. graphify skip 사유: 이 worktree 에서 graphify MCP 가 hook 으로 막혀 있고 변경이 시그니처 유지의 몸체 채움과 신규 export 추가뿐이다.
- 대응: 시각 비교는 `getTime()` 정수 비교라 시간대와 `TZ` 에 기대지 않는다.
- 리스크: `.mjs` 쪽 값 복제(`EU_UK_COUNTRY_CODES`·헤더·선택자)가 앱과 갈린다. 대응: 동일성 단위 테스트 셋이 먼저 빨개진다.
- 리스크: 모드 분기가 기존 모드 출력을 흔든다. 대응: 위치 인자 하나만 오면 `legacy` 로 분류한다. 분기는 `BASE` 선언 앞 한 곳이고 기존 줄을 고치지 않는다. 자가검증 칸에서 diff 로 확인한다.
- 리스크: 체크리스트 표 파서가 근거 칸의 `|` 나 다른 표의 같은 이름 행을 오독한다. 대응: 첫 칸이 항목 이름과 같은 첫 행만 취한다. 근거에 `|` 를 쓰지 않는다는 규칙을 체크리스트 1절에 적는다.
- 리스크: 304건 연속 요청이 느리거나 검증 배포에 부하를 준다. 대응: 동시 요청 수를 8 로 제한하고 요청마다 10초 타임아웃을 둔다(상수는 smoke.mjs 안에 둔다).
- 트레이드오프: 픽스처 생성에 브라우저를 쓴다. 서버 쪽 픽스처 경로를 새로 만들면 이 task 범위(스크립트와 문서)를 넘는다.
- 법·결제 task 가 아니므로 분량 예외는 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration integration_test/acceptance/global-launch/launch-checklist.test.ts 3건 통과(TZ=UTC)<br>V2 충족 · unit apps/web/scripts/lib/launch-checklist.test.ts 가 실제 deploy-checklist.md 를 읽어 상수 순서와 미확인과 null 을 단언합니다. static 은 TC 여섯 ID 를 같은 테스트가 근거 칸 글에서 ID 별로 단언해 받았습니다<br>V4 의 batch 1 몫 충족 · gate_verify.sh GATE_VERIFY_RESULT=green checks=5<br>가정: 체크리스트 90일 행에 `scripts/ops/count-purchases-by-channel.mjs --channel eximbay` 경로를 적었습니다(TASK-5 산출물로 실재 확인). 모델 검수 대상 중 무료 결과·궁합·리포트 영어 문장 원천 파일은 TASK-7 문서를 읽지 않아 확인하지 못했고 7절에 운영자 확인 줄로 남겼습니다 | skip: 시그니처를 바꾸지 않고 스텁 몸체만 채웠습니다. export 추가나 이름 변경이 없습니다 | 안 돌림: 판정 몸체를 처음 채우는 변경이라 되돌릴 이전 구현이 없습니다. 스텁 상태에서 빨강이던 acceptance 3건이 몸체를 채운 뒤 통과한 것이 정방향 증거입니다 | 테스트: apps/web/scripts/lib/launch-checklist.test.ts ← V1·V2 — 케이스 10개 / 경계값 2·단위 변환 1·판정 순서 3·null 빈값 4·화면 동작 0<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 판정 로직 충족 · unit scripts/smoke-lib.test.mjs(25건 통과, 기존 12건 포함. 정상 0·true·종료 0, EU 결제 요소 1 이면 종료 1, 대조 0 이면 false·종료 1)<br>V3 실서버 두 실행은 미실행 — 사람 몫(검증 배포에서 --eu-uk 실행, PR 본문에 출력 붙이기). satisfied: not-yet<br>V4 충족 · gate_verify.sh GATE_VERIFY_RESULT=green checks=5<br>가정 1: 한국어의 결제 화면은 `/{locale}/result|match/{id}/checkout`(올해·이번 주 상세 화면, offer-href.ts 주석)이 아니라 결과·궁합 페이지 자체다(결제 폼이 #paywall 로 그 안에 있음). 그래서 ko 의 luck-deep·match-deep 결제 화면 대상은 결과·궁합 주소와 같다. 리뷰 뒤 고침: en 도 같다. TASK-10 은 결제 폼에 판매 제안만 넘겼고 따로 결제 라우트를 두지 않았다. `/checkout` 은 한국어가 아니면 404 다(`canShowPeriodCheckout`). en 대상도 결과·궁합 주소로 바꾸고 `/checkout` 을 보지 않음을 테스트 하나로 묶었다(26건 통과)<br>가정 2: 픽스처 생성은 기존 흐름([4]~[6])을 추출하지 않고 smoke.mjs 에 최소 복제했다(기존 출력 줄 순서 보존). 한국어 폼 문구를 쓰므로 브라우저 로케일이 ko 로 열리는 환경을 전제한다<br>가정 3: 모드 분기를 `BASE` 앞에 두었고 기존 줄은 고치지 않았다. `--` 플래그가 있는데 인자가 틀리면 종료 코드 2 | graphify skip: 기존 export 는 건드리지 않고 smoke-lib.mjs 에 신규 export 만 더했다. caller 는 smoke.mjs 와 테스트뿐이다. graphify MCP 는 이 worktree 에서 hook 으로 막혀 있다 | 안 돌림: 신규 순수 함수 추가라 되돌릴 이전 구현이 없다. 판정 로직을 뒤집으면 EU 결제 요소 1 테스트가 빨개지는 구조다 | 테스트: scripts/smoke-lib.test.mjs ← V3 — 케이스 14개(리뷰 뒤 "결제 화면 대상은 en·ko 모두 결제 폼이 든 결과·궁합 페이지이고 한국어 밖에서 404 인 /checkout 을 보지 않는다" 하나 더함) / 경계값 2·단위 변환 0·판정 순서 5·null 빈값 2·화면 동작 4<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 시험 나라 헤더는 운영에서 읽히지 않으므로 EU·영국 연기 테스트는 검증 배포(배포 순서 3)에서만 돈다(ADR-0015 4절 C). 로케일 없는 주소 이동 비교와 en 첫 화면 확인은 운영에서도 돌 수 있는 비파괴 모드다.
- TC-global-launch-051 의 나라 정보 없음 접속은 검증 배포에서 만들 수 없어 XX·T1 만 사람이 본다. 체크리스트 `검증 배포 확인` 근거 칸도 XX·T1 두 값으로 적는다.
- device_manual TC 서명 시점: 012·039·043·051 은 검증 배포 뒤. 008 은 영어판 켜기 배포 뒤. 044 는 그 뒤 90일째 날이다. 008·044 는 S5 안에서 서명할 수 없을 수 있어 PO 가 S5 에서 면제나 서명 시점을 정한다.
- 이 체크리스트는 open-to-unlock 판과 달리 시각을 글자 순서가 아니라 `parseIsoWithOffset` 로 견준다.

## 오케스트레이터 기록 (2026-10-30, 독립 검토 차단 뒤)

검토가 V3 실서버 두 실행이 없다는 점(F1)을 차단으로 올렸고 반증에서도 살아남았다. 오케스트레이터가 V3 를 원문대로 돌렸다.

- `next start` 는 Worker 진입점(`worker.ts`)을 거치지 않아 시험 나라 헤더가 접속 나라로 옮겨지지 않는다. 그래서 V3 원문의 다른 길인 OpenNext 미리보기(`cf:preview`, `.dev.vars` 에 `GLOBAL_LAUNCH=on`·`ALLOW_TEST_COUNTRY=1`·`PAYMENT_MODE=dev`)로 돌렸다.
- 첫 실행 `node scripts/smoke.mjs --base-url http://localhost:8787 --eu-uk`: 실패 줄 0, 끝 두 줄 `eu_uk_payment_window_opened=0`·`control_payment_elements_ok=true`, 종료 코드 0.
- 둘째 실행: 결제 버튼이 있는 페이지를 EU 대상에 일부러 넣는 길이 없었다. `--inject-paying-page` 플래그를 더했다(미국 en 결과 페이지를 EU 대상으로 센다). `... --eu-uk --inject-paying-page` 는 `eu_uk_payment_window_opened=1`·종료 코드 1.
- F2: 픽스처를 만드는 브라우저를 `ko-KR` 로 연다. 스위치를 켠 빌드가 로케일 없는 주소를 Accept-Language 로 옮겨도 한국어 라벨을 찾는다. 위 두 실행이 이 고침 뒤에 픽스처를 만들었다.
- F3: 이 브랜치는 TASK-10 위에 쌓여 있다. TASK-10(PR #239) 머지 뒤 에픽을 합치면 범위 밖 파일이 빠진다.
- `smoke-lib.test.mjs` 28건 통과.
