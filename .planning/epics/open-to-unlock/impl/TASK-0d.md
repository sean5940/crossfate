<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-14
last-reviewed: 2026-10-14
status: active
epic-key: open-to-unlock
task-id: TASK-0d
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0d.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 새 TC 가 함께 쓸 궁합 유료 항목 픽스처·두 세션·문구 패턴·시간대 도우미를 QA 경로의 지원 모듈에 더하고 환경을 확인한다 (재계획 판)

## 판정 요약

- 만드는 것: 첫 판이 에픽 가지에 둔 지원 모듈 위에 새 TC(TC-open-to-unlock-044~064)와 관측이 바뀐 두 세션 TC 가 함께 쓸 도우미를 더한다. 지원 모듈 새 파일 8개(`timezone.ts` `match-paid-items.ts` `match-paid-forbidden.ts` `dom-reading.ts` `phrases.ts` `sessions.ts` `report-area.ts` `mutation-recorder.ts`)와 `env:` 확인 시험 새 파일 5개(`support-match-paid.test.ts` `support-dom.test.ts` `support-phrases.test.ts` `support-sessions.test.ts` `support-owner-cookie.test.ts`)다. 기존 파일은 `env.test.ts`·`env.test.tsx` 에 시험을 더하고 `test/acceptance/open-to-unlock/support/shared.ts` 에 재내보냄 다섯 줄을 더할 뿐 지우거나 바꾸지 않는다. 첫 판 범위(리포트 픽스처·본문 금지 목록·기준 시각 C·구매 시드·`fetch` 대체·스텁·`sqliteD1()` 감싸기·임시 저장소)는 다시 만들지 않는다. batch 는 9개이고 새 `env:` 시험은 56개 안팎이다.
- 지금 판정할 것:
  1. V 문장의 `main` 을 에픽 root `origin/epic/open-to-unlock` 으로 읽는다(원문: `tasks/TASK-0d.md` 4절 V4). 첫 판 산출이 에픽 가지에만 머지돼 있어 main 대비 diff 에는 이 task 와 무관한 에픽 변경이 섞인다. 오케스트레이터 지시이고 TASK-0a 재계획 판 판정 5 와 같은 읽기다. 이 구현 문서 경로 `.planning/epics/open-to-unlock/impl/TASK-0d.md` 한 줄은 이 task 소유라 허용으로 친다. 새 파일은 커밋 전에 `git diff --name-only` 에 안 잡히므로 V4 는 마지막 batch 커밋 뒤에 돈다.
  2. 세션 P 쿠키는 TASK-0a PR #71 「Source 대응표」 R12 원문대로 시험 안에서 직접 계산한다(`own_<결과 아이디>`=`base64url(HMAC-SHA256(결과 아이디, 열쇠))`, 열쇠는 시험 값). R12 의 마지막 칸이 권하는 `grantOwnership` 호출 길은 택하지 않았다. 모듈이 vitest 에서 서는지(`@opennextjs/cloudflare` 로딩·`OWNER_SECRET` 읽는 때)를 구현 몸체를 읽지 않고는 모르고 서지 않으면 세션 P 자체가 못 쓰이기 때문이다. 대신 batch 8 이 `isOwner` 로 교차 확인한다. 교차 확인이 서지 않아도 V 충족에는 영향이 없다. 서지 않을 때의 처리는 5절에 적었다. R12 의 괄호 `(결과 아이디, 열쇠)` 는 (메시지, 열쇠)로 읽는다. 이 읽기도 교차 확인이 증거다.
  3. `getMatchPaidItemsLabels('ko')` 는 지금 스텁이라 네 칸이 모두 빈 문자열이다. 이름표를 쓰는 도우미(`scoreText`·`labelProbes`)는 이름표를 인자로 받고 빈 칸이나 `{score}` 없는 틀에는 던진다. 빈 문자열은 `includes` 가 늘 참이라 던지지 않으면 "새는 것 0건" 이 거짓으로 통과하거나 모든 HTML 이 새는 것으로 보이기 때문이다. 그래서 `env:` 시험은 견본 이름표(`apps/web/i18n/ko/ui.json` 의 「잘 맞는 부분」「부딪히는 부분」「오래 가려면」과 R13 의 점수 틀 「궁합 점수 {score}점」)를 직접 넘긴다. 구현 task 가 이름표를 채우기 전의 TC-open-to-unlock-048 은 이 던짐으로 빨갛다. 의도된 빨강이다.
  4. V1 이 이름 붙인 확인 다섯은 task 2절대로 `env.test.ts`·`env.test.tsx` 에 더한다. 도우미 동작 확인(V2 와 지원 모듈 약속)은 첫 판처럼 `support-*.test.ts` 로 나눈다. `env.test.ts` 는 축이 이미 넷이라 `test-conventions.md` 의 "한 파일 축 셋 이하" 기준을 넘지만 파일 하나가 실행 환경 사실만 다루는 단일 목적이고 task 가 그 파일을 지목해서 따랐다.
  5. 약관 문장 나누기의 세부 규칙을 정했다(테스트 계획 1절 원문은 "블록 요소마다 텍스트를 모아 마침표 뒤에서 나눈 조각" 까지만 말한다). 블록 안에 블록이 있으면 안쪽 블록 텍스트를 바깥 블록에서 빼 한 번만 센다. 마침표는 숫자 사이(`9.900`)든 아니든 모두 나눈다. 블록 요소 밖(`div`·`span` 직속) 텍스트는 보지 않는다. 원문 그대로의 한계이고 머리 주석에 적는다.
  6. 워커의 자가검증 명령은 래퍼 한 줄이다. 래퍼는 인수 경로를 제외한 테스트(V3 와 같은 범위)·typecheck·lint·build 만 돈다. V1·V2 의 인수 명령(CIC-0002)은 메인이 batch 뒤에 돈다. 워커가 자기 batch 에서 인수 명령을 돌릴 수 있으면 돌려 6절에 적고 막히면 `메인 확인 대기` 로 적는다. UI task 도 결함 수정 task 도 아니다.
- 남은 위험:
  - 계획 단계에서 Bash 가 거부돼 vitest 를 돌려 보지 못했다. 새 환경 사실은 batch 첫 실행이 확인한다: (i) `America/Los_Angeles` 1월 오프셋 480 (ii) jsdom `MutationObserver` 가 마이크로태스크로 배달되고 `takeRecords()` 로 미배달분을 꺼낼 수 있다는 것 (iii) 노드의 `Request` 가 `cookie` 헤더를 거르지 않는다는 것 (iv) 노드 파일에서 `JSDOM` 의 `outerHTML` 이 두 세션에서 같은 문자열을 낸다는 것.
  - 루트 `test/`·`integration_test/` 는 어떤 `tsconfig` 에도 안 들어 있다. 게이트의 typecheck·lint 가 이 task 의 코드를 보지 않아 타입 오류는 실행에서 걸릴 때만 드러난다. 고치려면 `tsconfig` 변경이 필요해 QA 쓰기 범위 밖이다.
  - 세션 P 가 `getReportAccess().canView` 에 영향을 주지 않는 구조(R12: 쿠키·구매를 안 본다)라 P 쿠키가 틀려도 두 세션 TC 가 통과할 수 있다. P 쿠키의 충실도는 batch 8 교차 확인에만 달려 있고 그 시험은 떨어뜨릴 수 있다.
  - 워커가 인수 명령을 직접 못 돌리면 batch 안에서 새 시험의 통과를 못 보고 revert-to-red 도 못 한다. 메인 확인 결과가 red 면 그 batch 안에서 고쳐야 한다.
  - `verify_gate_mapping.py open-to-unlock TASK-0d` 를 돌리지 못했다. 이 세션에서 Bash 가 거부됐다. 스크립트의 V 항목 정규식은 `- [ ] V1:` 꼴만 읽는데 task 의 V 줄은 `V1 [integration·widget]:` 꼴이라 돌렸어도 `skipped_format` 이었을 것이다(첫 판과 TASK-0a 도 같았다). 판정을 안 한 것이라 통과로 세지 않고 4절 표를 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 쓰는 곳은 `test/acceptance/**`·`integration_test/acceptance/**`·이 구현 문서 하나뿐이다. `apps/web/**`·`packages/**`·`vitest.config.ts`·`package.json`·`tsconfig*`·`.github/**` 는 고치지 않는다. 첫 판에서 TASK-0b 가 더한 지원 모듈과 TC 시험 파일도 고치지 않는다. 소유는 파일 이름과 첫 판 구현 문서의 17개 목록을 대조해 가렸다. TASK-0b 소유는 `assert-helpers.ts` `guarded-invoker.ts` `page-env.ts` `refund-harness.ts` `store-holder.ts` `store-rows.ts` `store-scenario.ts` `ux-registry.ts` `widget-shared.ts` 와 TC 시험 파일, `support-store-rows.test.ts`, `support-ux-registry.test.ts` 다. 세션 O 의 `next/headers` 대체는 `page-env.ts` 의 `nextHeadersModule` 이 이미 있으나 세션을 고르지 못해 새 모듈 `sessions.ts` 가 세션을 고르는 대체 값을 따로 낸다.
- A2: 읽은 코드는 QA 제약 안이다. TASK-0a 스텁 `match-paid-items-source.ts`(28줄 전체)와 `messages.ts` 의 이름표 부분(44~59줄)과 `ownership.ts` 의 export 줄 셋(`grantOwnership`·`isOwner`·`revokeOwnership` 시그니처)이다. qmd 스니펫이 `grantOwnership` 앞 두 줄(`const key = secret(); if (!key) return;`)을 보여 줬으나 몸체는 열지 않았다. 데이터 파일 `apps/web/i18n/ko/ui.json` 의 228·230·240줄을 견본 이름표 값 확인에 읽었다. 첫 판 지원 모듈은 export 줄과 머리 주석을 읽었다.
- A3: 첫 판 6절이 확인한 환경 사실을 그대로 쓴다(정본은 지원 모듈 머리 주석). `server-only` 대체는 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 형이다. `next/headers` 대체 키는 `@/node_modules/next/headers.js` 다. 감싸지 않은 `sqliteD1()` 은 `?NNN` 에 던지고 `sqlite.ts` 의 어댑터가 푼다. `web-modules.ts` 는 `new URL` 꼴 대신 `resolve(dirname(fileURLToPath(import.meta.url)), …)` 로 경로를 센다. `react` 는 apps/web 의 한 벌이다. jsdom 30.1.2 와 vitest 3.2.7 이 선다. 이번에 새로 세우는 가정은 판정 요약 남은 위험의 (i)~(iv)와 `isOwner` 교차 확인 조건이다.
- A4: 시험은 TASK-0a 스텁의 동작을 단언하지 않는다. 구현 task 가 스텁을 채워도 이 시험이 깨지면 안 된다. 특히 `getMatchPaidItemsLabels` 의 빈 값과 `getMatchPaidItemsSource` 의 null 을 기대하지 않는다. 이름표 값을 쓰는 시험은 견본 이름표를 인자로 넘기고 원천은 `vi.mock` 으로 가짜로 바꾼다. 예외는 batch 8 의 `isOwner` 교차 확인 하나이며 스텁이 아니라 기존 구현의 공개 함수만 부른다.
- A5: 지원 모듈은 apps/web 에서 `import type` 만 가져온다. 런타임 import 는 batch 8 시험 파일의 `@/lib/ownership` 동적 import 하나뿐이다.
- A6: 지원 모듈은 import 시점에 로컬 시간대에 기대는 코드를 쓰지 않는다. `timezone.ts` 도 호출할 때만 `process.env.TZ` 를 건드린다.
- A7: 실제 모듈은 `integration_test/acceptance/open-to-unlock/support/` 한 곳에 두고 위젯 시험에 필요한 것만 `test/acceptance/open-to-unlock/support/shared.ts` 가 `export *` 로 다시 낸다(`dom-reading`·`phrases`·`mutation-recorder`·`match-paid-items`·`match-paid-forbidden`). 노드 전용(`sessions`·`report-area`)과 위젯이 안 쓰는 것(`timezone`)은 뺀다. `export *` 끼리 이름이 겹치면 겹친 이름이 조용히 빠지므로 새 export 이름은 기존 모듈과 겹치지 않게 지었다.
- A8: 이 task 는 UI task 도 결함 수정 task 도 아니어서 컨테이너 대안 표와 근본 원인 표를 두지 않는다. Gate 1(모호성)은 영향 모듈이 파일 단위로 정해져 있고 V1~V4 가 명령과 단언으로 적혀 있어 통과다.
- A9: `.tsx` 시험은 첫 판처럼 classic JSX pragma 두 줄과 `React` 를 `./support/shared` 에서 가져온다. 새 `vi.mock` 은 시험 파일마다 줄을 복사한다. 지원 모듈에서 대신 걸면 호이스팅 순서를 보장하지 못한다.
- A10: 테스트 위치는 인수 경로 이름(`acceptance` 디렉터리)으로 가른다. 지원 모듈은 파일 이름에 `.test.` 가 없어야 시험으로 돌지 않는다. 새 시험 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않는다.

## 2. 영향 파일

새 파일 13개와 수정 3개다. 아래 읽기 전용 파일과 수정 대상은 모두 `Read` 또는 `Grep` 으로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/open-to-unlock/support/timezone.ts` | 신규 | `process.env.TZ` 를 바꾸고 되돌리는 도우미(TC-open-to-unlock-044) | read |
| `integration_test/acceptance/open-to-unlock/support/match-paid-items.ts` | 신규 | 궁합 유료 항목 픽스처와 `match-paid-items-source` 모듈 대체 값 | read |
| `integration_test/acceptance/open-to-unlock/support/match-paid-forbidden.ts` | 신규 | 궁합 유료 항목 금지 목록·이름표 조각·제목 충돌 전제 도우미 | read |
| `integration_test/acceptance/open-to-unlock/support/dom-reading.ts` | 신규 | HTML 을 `JSDOM` 으로 읽어 Key 로 찾고 화면 문구를 모으는 도우미(TC-open-to-unlock-046·048·050·052·062·063) | read |
| `integration_test/acceptance/open-to-unlock/support/phrases.ts` | 신규 | 문구 패턴 세 상수와 약관 문장 나누기 | read |
| `integration_test/acceptance/open-to-unlock/support/sessions.ts` | 신규 | 세션 P·O 의 `Request`·`next/headers` 대체 값 | read, qmd |
| `integration_test/acceptance/open-to-unlock/support/report-area.ts` | 신규 | 두 세션 렌더의 `report_area` HTML 을 뽑아 견주는 도우미 | read |
| `integration_test/acceptance/open-to-unlock/support/mutation-recorder.ts` | 신규 | `MutationObserver` 로 문서 변화를 기록하는 도우미(TC-open-to-unlock-049) | read |
| `integration_test/acceptance/open-to-unlock/support-match-paid.test.ts` | 신규 | 궁합 유료 항목 픽스처·금지 목록 확인(V2) | read |
| `integration_test/acceptance/open-to-unlock/support-dom.test.ts` | 신규 | DOM 읽기 도우미 확인 | read |
| `integration_test/acceptance/open-to-unlock/support-phrases.test.ts` | 신규 | 패턴 상수·약관 문장 나누기 확인(V2) | read |
| `integration_test/acceptance/open-to-unlock/support-sessions.test.ts` | 신규 | 세션 도우미·`report_area` 견주기 확인 | read |
| `integration_test/acceptance/open-to-unlock/support-owner-cookie.test.ts` | 신규 | 세션 P 쿠키가 기존 소유자 판정에 받아들여지는지 교차 확인(떨어뜨릴 수 있음) | read, qmd |
| `integration_test/acceptance/open-to-unlock/env.test.ts` | 수정 | V1 (a)(b)(c)(d) 확인 시험 12개를 더한다. 기존 시험은 그대로 둔다 | read |
| `test/acceptance/open-to-unlock/env.test.tsx` | 수정 | V1 (e) `MutationObserver` 확인과 `shared.ts` 경유 확인 시험 3개를 더한다. 기존 시험은 그대로 둔다 | read |
| `test/acceptance/open-to-unlock/support/shared.ts` | 수정 | 새 모듈 다섯의 `export *` 줄을 더한다. 기존 줄은 그대로 둔다 | read |
| `integration_test/acceptance/open-to-unlock/support/fixtures.ts` | 읽기 전용 | `FIXTURE_SUBJECTS`·`MISSING_SUBJECT_ID`·`allFixtureReports` 를 쓴다 | read |
| `integration_test/acceptance/open-to-unlock/support/forbidden.ts` | 읽기 전용 | `leakedFragments(haystack, forbidden)` 이 목록을 인자로 받아 궁합 유료 항목 검색도 이 함수를 쓴다. `htmlToText`·`buildForbiddenSentences` 도 쓴다 | read |
| `integration_test/acceptance/open-to-unlock/support/report-source-mock.ts` | 읽기 전용 | `vi.mock` 값 모양의 본보기(`reportContentSourceModule`) | read |
| `integration_test/acceptance/open-to-unlock/support/store-holder.ts` | 읽기 전용 | 모듈 상태로 `vi.mock` 값을 바꾸는 본보기(`useStore`). `useSession` 이 같은 모양을 쓴다 | read |
| `integration_test/acceptance/open-to-unlock/support/page-env.ts` | 읽기 전용 | `nextHeadersModule`(세션 O 와 같은 값)과 `vi.mock` 키 줄의 본보기. TASK-0b 소유라 고치지 않는다 | read |
| `test/acceptance/open-to-unlock/support/widget-shared.ts` | 읽기 전용 | `export * from "./shared"` 로 새 export 가 위젯 시험에 흘러간다. TASK-0b 소유라 고치지 않는다 | read |
| `apps/web/server/open-step/match-paid-items-source.ts` | 읽기 전용 | `MatchCard`·`MatchPaidItems`·`MatchPaidItemsSource` 타입과 `getMatchPaidItemsSource`(스텁은 늘 null) | read |
| `apps/web/components/open-step/messages.ts` | 읽기 전용 | `MatchPaidItemsLabels` 타입(네 칸 `score`·`strength`·`friction`·`adviceHeading`)과 스텁 `getMatchPaidItemsLabels` | read |
| `apps/web/lib/ownership.ts` | 읽기 전용 | batch 8 이 `isOwner(id: string): Promise<boolean>` 만 부른다. 몸체는 읽지 않았다 | qmd, read |
| `apps/web/i18n/ko/ui.json` | 읽기 전용 | 견본 이름표 값의 출처(`strengthsTitle`·`frictionsTitle`·`adviceTitle`) | qmd, read |
| `vitest.config.ts` | 읽기 전용 | 별칭 `@` 가 `apps/web` 을 가리킨다. 다른 설정은 없다 | read |

**손대지 말 것**: `apps/web/**` 전부와 `packages/**` 와 `vitest.config.ts` 와 루트·apps/web `package.json` 과 `pnpm-lock.yaml` 과 `tsconfig*.json` 과 `.github/workflows/ci.yml` 과 `ultra.config.json` 과 `docs/**` 다. 첫 판 TASK-0d 의 지원 모듈(`fixtures.ts` `report-source-mock.ts` `forbidden.ts` `times.ts` `purchase-rows.ts` `stubs.ts` `sqlite.ts` `temp-store.ts` `web-modules.ts` `fetch-swap.ts`)과 시험(`support-report.test.ts` `support-seeds.test.ts` `support-store.test.ts` `support-web.test.ts`)도 고치지 않고 더하기만 한다. 다른 TASK 의 `tasks/`·`impl/`·`context/` 와 이 task 의 `tasks/TASK-0d.md` 본문도 박제라 고치지 않는다.

## 3. Commit 로드맵

한 batch 는 5파일 이하 200줄 이하다. 줄 수는 시험을 포함한 예상치이고 200줄을 넘기면 시험 일부를 다음 batch 로 넘긴다. 워커의 자가검증 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 한 줄이다(마지막 줄 `GATE_VERIFY_RESULT=green|red`). 출력에 `GATE_REPEAT_STOP` 이 나오면 더 고치지 않고 6절에 남은 실패를 적고 멈춘다. 래퍼는 batch 1 착수 전 기준선 1회와 batch 9 끝 최종 1회만 돈다(이 task 의 파일은 typecheck·lint·build 범위 밖이라 중간에 돌려도 얻는 것이 없다). 인수 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 는 메인이 batch 뒤에 돈다. 기준은 새 `env:` 시험이 모두 통과하고 기준선 대비 통과 수가 줄지 않는 것이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시간대 도우미 (예상 75줄 2파일) | `integration_test/acceptance/open-to-unlock/support/timezone.ts` `integration_test/acceptance/open-to-unlock/env.test.ts` | 착수 전에 기준선을 적는다. 래퍼 1회와 V3 맨 명령 1회의 `Test Files`·`Tests` 줄이다. 인수 명령도 돌릴 수 있으면 1회 적고 이미 빨간 시험이 있으면 이름만 적고 고치지 않는다. 새 시험 4개: `America/Los_Angeles` 로 바꾸면 1월 오프셋이 480이다(V1 d). 구간이 끝나면 오프셋이 0이다(V1 d). 원래 `TZ` 가 없었으면 되돌릴 때 키를 지운다(`'TZ' in process.env` 가 거짓이고 문자열 `undefined` 를 남기지 않는다). 구간 안에서 던져도 원래 값으로 돌아온다 |
| 2 | 궁합 유료 항목 픽스처와 원천 모듈 대체 (예상 175줄 3파일) | `.../support/match-paid-items.ts` `.../env.test.ts` `.../support-match-paid.test.ts` | 인수 명령. `env.test.ts` 의 새 시험 2개(V1 a): `vi.mock` 으로 대체한 뒤 `getMatchPaidItemsSource().items('match-subject-a')` 가 `fixtureMatchPaidItems('match-subject-a')` 와 같고 `'no-such-subject'` 는 null 이다. `support-match-paid.test.ts` 의 새 시험 7개(V2): 카드 둘(강점 하나 부딪힘 하나 순서대로)·점수 87·문장 10자 이상·문장 아홉 개가 서로 다름·리포트 픽스처 문장과 서로 부분 문자열이 아님·궁합이 아닌 subjectId 와 없는 subjectId 는 null·돌려준 값을 고쳐도 다음 값에 영향이 없음 |
| 3 | 궁합 유료 항목 금지 목록과 이름표 전제 (예상 125줄 2파일) | `.../support/match-paid-forbidden.ts` `.../support-match-paid.test.ts` | 인수 명령. `support-match-paid.test.ts` 의 새 시험 7개(V2): 금지 목록에 카드 문장 여섯·조언 문장 셋·점수 틀에 87 을 넣은 문자열(견본 틀로 「궁합 점수 87점」)이 든다. 점수 문자열이 10자 미만(9자)이어도 목록에 든다. 점수 틀이 비었거나 `{score}` 가 없으면 던진다. 이름표 조각이 강점·부딪힘·조언 머리말·`{score}` 앞 글자(양끝 공백 뺀)다. 이름표가 하나라도 비면 던진다. 리포트 픽스처 제목에 견본 조각이 안 든다(`titleCollisions` 가 빈 배열). 조각이 제목에 들면 그 제목을 돌려준다(양성 대조) |
| 4 | DOM 읽기 도우미 (예상 150줄 3파일) | `.../support/dom-reading.ts` `.../support-dom.test.ts` `.../env.test.ts` | 인수 명령. `env.test.ts` 의 새 시험 1개(V1 c): 노드 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다. `support-dom.test.ts` 의 새 시험 7개: Key 로 찾기·없는 Key 는 null·같은 Key 는 문서 순서·텍스트와 `title`·`aria-label`·`placeholder` 값 모으기(`alt`·`data-*` 제외)·`Document` 를 넘겨도 텍스트 모으기·속성에만 있는 문구도 찾기·문자열과 정규식 둘 다 받고 못 찾은 것은 돌려주지 않기 |
| 5 | 문구 패턴과 약관 문장 나누기 (예상 140줄 2파일) | `.../support/phrases.ts` `.../support-phrases.test.ts` | 인수 명령. `support-phrases.test.ts` 의 새 시험 7개(V2): 세 패턴 상수가 테스트 계획 1절 원문과 같다(원문 `source` 문자열 넷·셋·셋을 시험 안에 글자 그대로 두고 견주며 플래그는 모두 빈 문자열). 대표 문장에 맞고 반대 문장에는 안 맞는다(`PAYER_ONLY` 한 시험 `LEGAL`·`PAYMENT` 한 시험). `<p>가. 나.</p><h2>다</h2>` 에서 조각 셋을 낸다. 블록 안 블록은 안쪽 텍스트를 한 번만 센다. `sentencesMatching` 이 맞는 조각만 돌려준다. 노드(HTML 문자열)와 DOM 루트 두 입력이 같은 조각을 낸다 |
| 6 | 세션 P·O 도우미 (예상 190줄 3파일) | `.../support/sessions.ts` `.../env.test.ts` `.../support-sessions.test.ts` | 인수 명령. `env.test.ts` 의 새 시험 5개(V1 b): 세션 O 의 `Request` 에 `cookie` 헤더가 없다. 세션 P 의 `Request` 의 `cookie` 헤더가 `own_luck-subject-a=` 로 시작하는 쿠키를 담는다(이름 줄은 R12 원문 `own_` 를 시험 안에 글자 그대로 둔다). `next/headers` 대체의 `cookies().get('own_luck-subject-a')` 가 세션 P 에서 값을 세션 O 에서 undefined 를 낸다(시험 둘). `headers()` 의 `cookie` 가 세션마다 다르다. `support-sessions.test.ts` 의 새 시험 5개: 쿠키 값이 결과 아이디마다 다르다. 열쇠마다 다르다. base64url 글자만 담고 패딩이 없다. `sessionP()` 기본이 픽스처 subjectId 여섯의 쿠키를 담는다. 아무 세션도 고르지 않으면 세션 O 로 동작한다. 합계가 200줄을 넘기면 값 형식 시험을 batch 7 로 넘긴다 |
| 7 | `report_area` 견주기 (예상 75줄 2파일) | `.../support/report-area.ts` `.../support-sessions.test.ts` | 인수 명령. `support-sessions.test.ts` 의 새 시험 5개: `reportAreaHtml` 이 해당 화면 번호 Key 요소의 HTML 을 돌려준다(화면 번호가 다른 Key 는 null). `report_area` 가 없는 HTML 에는 null 이다. `sameReportArea` 가 같은 영역 둘에 true 다. 안쪽 문구가 다르면 false 다. 한쪽에만 없거나 둘 다 없으면 false 다(둘 다 없을 때 false 가 null 끼리 같다는 거짓 통과를 막는 대조다) |
| 8 | 세션 P 쿠키 교차 확인 (예상 55줄 1파일) | `.../support-owner-cookie.test.ts` | 인수 명령. 새 시험 3개: `OWNER_SECRET` 시험 값을 `vi.stubEnv` 로 두고 `useSession(sessionP([id]))` 일 때 `isOwner(id)` 가 true 다. 세션 O 일 때 false 다. 다른 열쇠로 만든 쿠키는 false 다(HMAC 을 실제로 검사한다는 대조). 5절의 떨어뜨리는 조건에 해당하면 이 파일을 커밋하지 않고 6절에 사유를 적는다 |
| 9 | 문서 변화 기록과 위젯 쪽 재내보냄 (예상 100줄 3파일)과 최종 확인 | `.../support/mutation-recorder.ts` `test/acceptance/open-to-unlock/env.test.tsx` `test/acceptance/open-to-unlock/support/shared.ts` | 인수 명령. `env.test.tsx` 의 새 시험 3개: `recordMutations` 가 요소 하나를 더한 변화를 한 건 기록한다(V1 e). 첫 변화가 배달된 뒤 더한 두 번째 변화는 배치 둘로 남고 각 배치가 배달 시점의 문서 상태를 담는다. `shared.ts` 로 가져온 `phrasesIn` 이 jsdom 에서 그린 요소의 `aria-label` 에서 문구를 찾는다. 이어 `shared.ts` 의 새 export 이름이 `widget-shared.ts`·`shared.ts` 경유 기존 export 와 겹치지 않는지 단일 파일 Grep 으로 대조한다. V3 맨 명령으로 파일 수와 통과 수가 기준선과 같고 출력에 `acceptance/` 경로가 없는지 본다. 래퍼 최종 1회를 돈다. 마지막 커밋 뒤 V4 를 돈다 |

테스트를 받는 batch 는 9개 전부다. 이 task 의 지원 모듈이 결함 종류 중 경계값(문장 10자 경계와 9자 점수 문자열·마침표 뒤 나누기)과 null·빈값(없는 subjectId 는 null·원래 `TZ` 가 없을 때·빈 이름표·쿠키 없는 세션)과 판정 순서(변화 배치의 배달 순서)를 새로 쓴다. 그래서 해당 batch 의 검증 칸에 새 시험 파일을 적었고 같은 batch 포함 파일에도 넣었다.

## 4. 검증 매핑

마지막 칸은 `tasks/TASK-0d.md` 4절의 V 문구 전문이다. V1 은 환경이 둘(node·jsdom)이라 게이트 행을 둘로 나눴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2·4·6 | integration | `integration_test/acceptance/open-to-unlock/env.test.ts`. (a) batch 2: `vi.mock` 으로 `match-paid-items-source` 를 `matchPaidItemsSourceModule` 로 바꾼 뒤 `getMatchPaidItemsSource().items('match-subject-a')` 가 픽스처와 같고 `'no-such-subject'` 에는 null 이다. (b) batch 6: 세션 O 의 `Request` 에 `cookie` 헤더가 없고 세션 P 의 `Request` 에 `own_luck-subject-a=` 로 시작하는 쿠키가 있으며 `nextHeadersSessionModule` 의 `cookies().get` 이 세션 P 에서 값을 세션 O 에서 undefined 를 낸다. (c) batch 4: `new JSDOM('<div data-ux-key="x"></div>').window.document.querySelector('[data-ux-key="x"]')` 가 요소다. (d) batch 1: `withTimeZone('America/Los_Angeles', …)` 안에서 `new Date(2026, 0, 1).getTimezoneOffset()` 이 480 이고 밖으로 나오면 0 이다. 첫 판 `env:` 시험도 함께 통과한다. 명령은 `corepack pnpm test test/acceptance integration_test/acceptance` 다. 시험 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않는다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 새로 확인하는 것: (a) `vi.mock` 으로 `match-paid-items-source` 를 픽스처 원천으로 대체한 뒤 `getMatchPaidItemsSource().items(<픽스처 subjectId>)` 가 픽스처를, 없는 subjectId 에 null 을 돌려준다, (b) 세션 O 의 `Request` 에 `cookie` 헤더가 없고 세션 P 의 `Request` 에 TASK-0a 가 적은 쿠키 이름이 있으며 `next/headers` 대체가 두 세션에서 다른 `cookies()` 값을 낸다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) TZ 도우미로 `'America/Los_Angeles'` 로 바꾸면 `new Date(2026, 0, 1).getTimezoneOffset()` 이 0 이 아니고 되돌리면 0 이다, (e) jsdom 파일에서 `MutationObserver` 기록 도우미가 요소 하나를 더한 변화를 한 건 기록한다. |
| V1 | 9 | widget | `test/acceptance/open-to-unlock/env.test.tsx`(머리 `// @vitest-environment jsdom` 과 classic JSX pragma). (e) `recordMutations(root)` 뒤 `root.append(span)` 한 번을 하고 `stop()` 하면 배치 하나이고 그 안 기록이 한 건이며 `addedNodes` 가 그 `span` 이다. 같은 파일에 배달 시점의 문서 상태를 확인하는 시험과 `shared.ts` 경유 `phrasesIn` 시험을 둔다. 명령은 같다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 새로 확인하는 것: (a) `vi.mock` 으로 `match-paid-items-source` 를 픽스처 원천으로 대체한 뒤 `getMatchPaidItemsSource().items(<픽스처 subjectId>)` 가 픽스처를, 없는 subjectId 에 null 을 돌려준다, (b) 세션 O 의 `Request` 에 `cookie` 헤더가 없고 세션 P 의 `Request` 에 TASK-0a 가 적은 쿠키 이름이 있으며 `next/headers` 대체가 두 세션에서 다른 `cookies()` 값을 낸다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) TZ 도우미로 `'America/Los_Angeles'` 로 바꾸면 `new Date(2026, 0, 1).getTimezoneOffset()` 이 0 이 아니고 되돌리면 0 이다, (e) jsdom 파일에서 `MutationObserver` 기록 도우미가 요소 하나를 더한 변화를 한 건 기록한다. |
| V2 | 2·3·5 | integration | `support-match-paid.test.ts`(batch 2·3)와 `support-phrases.test.ts`(batch 5). 궁합 유료 항목 픽스처가 카드 둘이고 모든 문장이 10자 이상이며 리포트 픽스처 문장과 서로 부분 문자열이 아니다. 금지 목록에 견본 틀로 만든 「궁합 점수 87점」이 든다. 세 패턴 상수의 `source` 가 원문과 같다(넷·셋·셋). `splitLegalSentences('<p>가. 나.</p><h2>다</h2>')` 가 `['가.', '나.', '다']` 다. 명령은 `corepack pnpm test test/acceptance integration_test/acceptance` 다 | 지원 모듈 확인 테스트(`env:` 접두)가 궁합 유료 항목 픽스처의 카드 둘·문장 10자 이상·리포트 픽스처 문장과 겹치지 않음, 금지 목록에 `score` 틀에 87 을 넣은 문자열이 듦, 세 패턴 상수가 테스트 계획 1절 원문과 같음(`PAYER_ONLY_PATTERNS` 넷·`LEGAL_TIMING_PATTERNS` 셋·`PAYMENT_TIMING_PATTERNS` 셋), 약관 문장 나누기가 `<p>가. 나.</p><h2>다</h2>` 에서 조각 셋을 냄을 단언하고 통과한다. |
| V3 | 9 | static | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 를 batch 1 착수 전 기준선과 batch 9 끝에 한 번씩 돌린다. 종료 코드 0 이고 `Test Files`·`Tests` 줄이 기준선과 같으며 실행 파일 목록에 `acceptance/` 경로가 없다(명령 에코 줄의 `--exclude '**/acceptance/**'` 만 있다). 이 task 의 파일은 모두 인수 경로 안이다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더하거나 고친 파일이 0개이고 종료 코드 0 이다. |
| V4 | 9 | static | 마지막 batch 커밋 뒤 `git diff --name-only origin/epic/open-to-unlock`(판정 요약 1번 읽기). 경로가 `integration_test/acceptance/open-to-unlock/` 와 `test/acceptance/open-to-unlock/` 아래 파일과 이 구현 문서 한 줄뿐이다. 첫 판 `env:` 시험은 이름 그대로 남아 통과한다(`env.test.ts` 의 기존 시험 7개와 `env.test.tsx` 의 기존 시험 8개를 이름으로 대조) | `git diff --name-only main` 이 `test/acceptance/**`·`integration_test/acceptance/**` 밖의 경로를 담지 않는다. 첫 판 `env:` 테스트가 이름 그대로 남아 통과한다. |

## 5. 리스크·트레이드오프

- 리스크: 세션 P 쿠키가 기존 소유자 판정에 안 받아들여질 수 있다. 근거가 R12 한 줄이다. 값의 인자 순서(메시지, 열쇠)·base64url 변형·열쇠를 읽는 때를 코드로 확인하지 못했다.
- 대응: batch 8 이 `isOwner` 로 확인한다. 거짓이면 `createHmac` 의 메시지와 열쇠를 바꿔 한 번 더 시험한다. 둘 다 거짓이거나 `@/lib/ownership` 이 vitest 에서 로드되지 않으면(`@opennextjs/cloudflare` 오류 등) 그 파일을 커밋하지 않는다. 6절 batch 8 행에 오류 전문과 "교차 확인 불가 — 쿠키는 R12 원문 그대로" 를 적고 PR 본문 확인 표의 미확인 줄에도 올린다. 두 세션 TC 는 `getReportAccess` 가 쿠키를 안 보는 구조라 V1 (b)와 TC 통과에는 영향이 없다. TASK-0a 에 R12 정정을 요청하는 일은 이 task 가 하지 않는다.
- 리스크: 이름표를 쓰는 도우미가 구현 전 TC 를 던짐으로 막는다. TASK-0b 가 이름표를 모듈 최상위에서 부르면 시험 파일 수집이 통째로 실패한다.
- 대응: 도우미는 모두 함수이고 모듈 최상위 상수가 이름표에 기대지 않는다. 머리 주석에 "이름표 도우미는 `beforeAll` 이나 시험 안에서 부른다" 를 적는다.
- 리스크: 약관 문장 나누기가 마침표를 숫자 사이에서도 나눈다. 가격 표기(`9.900`)가 든 문장은 조각이 되어 `LEGAL_TIMING_PATTERNS` 의 `[^.]*` 때문에 놓칠 수 있다. 블록 밖 텍스트도 못 본다.
- 대응: 테스트 계획 1절 원문이 정한 규칙이라 그대로 따르고 한계를 `phrases.ts` 머리 주석과 N절 TASK-0b 인계에 적는다. 약관·환불 정책 페이지의 때 문장은 가격이 아니라 날짜·기간이라 영향이 작다고 보고 사람 확인(TC-open-to-unlock-064)이 받친다.
- 리스크: `MutationObserver` 로 "중간 문서" 를 잡는 방법이 배달 시점에 기댄다. 한 번의 동기 커밋 안에서 두 요소가 따로 생겼다 사라지는 일은 보이지 않는다.
- 대응: `recordMutations` 는 배치마다 배달 시점의 문서 상태(`seen`)를 함께 남긴다. React 가 두 갱신을 다른 마이크로태스크에 나눠 그리면 사이 상태가 `seen` 에 남는다. 한 동기 커밋이면 중간 문서가 사용자에게도 안 보이므로 TC-open-to-unlock-049 의 뜻과 맞는다. batch 9 의 "배달 뒤에 더한 변화는 배치 둘" 시험이 이 성질의 증거다.
- 리스크: 루트 `test/`·`integration_test/` 는 `tsc --build` 에도 eslint 에도 안 잡힌다.
- 대응: 지원 모듈 코드를 짧게 두고 모든 모듈을 시험으로 한 번 이상 실행한다. 타입은 `import type` 으로만 쓴다. 타입 검사까지 하려면 루트 `tsconfig` 변경이 필요하고 그 판단은 사람 몫이다.
- 리스크: `export *` 로 다시 내보내는 이름이 겹치면 겹친 이름이 조용히 빠져 위젯 시험 4개(`widget-shared` 경유)와 `env.test.tsx`(`shared` 직접)가 `is not a function` 으로 깨진다.
- 대응: 새 export 이름을 기존 모듈 export 목록(`fixtures` `forbidden` `purchase-rows` `report-source-mock` `stubs` `times` `web-modules` `fetch-swap` `assert-helpers` `ux-registry` 와 `widget-shared` 의 `keyed`·`keyedAll`·`textsOf`·`follows`·`SCREEN_OF_PRODUCT`)과 대조해 지었고 batch 9 가 한 번 더 대조한다.
- 리스크: 지원 모듈 API 가 TASK-0b 의 실제 TC 에 안 맞을 수 있다. 이 task 는 TC 를 쓰지 않아 사용 방식을 다 알 수 없다.
- 대응: N절 설계 표를 TC-open-to-unlock-001·016·040~064 본문(`context/TASK-0b.md`)에서 정했다. TASK-0b 가 모자란 도우미를 발견하면 QA 범위 안에서 같은 디렉터리에 더한다. 이 task 가 만든 모듈은 고치지 않고 더하기만 한다는 가정을 둔다.
- graphify skip 사유: 이 세션에서 graphify MCP 연결이 실패했다(오케스트레이터 지시로 쓰지 않음). 기존 파일 수정은 시험 파일 둘(`env.test.ts`·`env.test.tsx`)과 `shared.ts` 한 줄 추가뿐이다. `shared.ts` 의 가져가는 쪽은 `widget-shared.ts` 한 곳이고 그 가져가는 쪽이 위젯 시험 4개(`open-flow`·`open-states`·`report-area`·`terms-section`)와 `env.test.tsx` 다(import 줄을 단일 파일 Grep 으로 확인). caller 5개 이하이고 이름 추가만 하므로 호환성 전략은 위 이름 충돌 대조다. caller 0 대조군은 해당 없다. 후보 단일성: 세션 대체 후보 `page-env.ts` 의 `nextHeadersModule` 이 있으나 세션을 고르지 못해 새 모듈을 두었다(A1).
- `verify_gate_mapping.py` 결과: 실행하지 못했다. Bash 거부로 돌릴 수 없었다. 4절에 V1~V4 가 모두 있고 게이트 칸은 V1 이 integration 과 widget 두 행, V2 가 integration, V3·V4 가 static 이며 `out-of-scope`·수동·눈으로 확인 값이 없다. V4 처럼 기계로 받을 수 있는 V 를 사람 확인에 맡긴 행도 없다. 메인이 스크립트를 돌릴 수 있으면 `skipped_format` 이 나오는지 본다(V 줄 꼴 때문에 예상된 결과다).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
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
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |

## N. Notes

- 착수 지점: 60e4476
- 2026-10-14 재계획: 첫 판(2026-10-12, 착수 지점 71d026c)이 done 이었고 테스트 계획 새 판(2026-10-13)이 공통 규칙에 궁합 유료 항목 픽스처·두 세션·`PAYER_ONLY_PATTERNS`·약관 때 패턴을 더해 진입 웨이브를 다시 열었다. TASK-0a 재계획 판과 같은 방식으로 이 문서를 통째로 바꿔 썼다. 첫 판 6절의 확인 기록은 지원 모듈 머리 주석에 환경 사실로 남아 있어 옮기지 않았다.
- 커밋 규칙: 메시지는 `docs/conventions.md` 6절대로 `test: <한국어 요약>` 꼴이고 본문은 `- ` 목록이다. 마지막 문단에 `Refs: TASK-open-to-unlock-0d` 줄을 두고 `Co-Authored-By` 트레일러를 단다. 메시지 초안: 1 `test: 시간대를 바꾸고 되돌리는 도우미 추가` / 2 `test: 궁합 유료 항목 픽스처와 원천 모듈 대체 추가` / 3 `test: 궁합 유료 항목 금지 목록과 이름표 전제 도우미 추가` / 4 `test: HTML 을 Key 로 읽고 화면 문구를 모으는 도우미 추가` / 5 `test: 결제한 사람만 열 수 있다는 문구와 약관 때 패턴과 문장 나누기 추가` / 6 `test: 결제한 브라우저와 다른 브라우저 세션 도우미 추가` / 7 `test: 두 세션의 리포트 자리 HTML 을 견주는 도우미 추가` / 8 `test: 세션 쿠키가 기존 소유자 판정에 받아들여지는지 교차 확인 추가` / 9 `test: 문서 변화를 기록하는 도우미와 위젯 쪽 재내보냄 추가`.
- PR 본문에 옮길 출처 줄(세션 P 쿠키): `세션 P 쿠키 출처: TASK-0a PR #71 본문 「Source 대응표」 R12 — 쿠키 이름 own_<결과 아이디>, 값 base64url(HMAC-SHA256(결과 아이디, 열쇠)), 열쇠 OWNER_SECRET(시험은 시험 값). getReportAccess().canView 는 getReading·getMatch 만 읽고 쿠키·구매를 안 본다. 궁합 이름표 키는 R13 (strength←strengthsTitle, friction←frictionsTitle, adviceHeading←adviceTitle, score 는 「궁합 점수 {score}점」 꼴).` 교차 확인(batch 8) 결과를 같은 줄 뒤에 붙인다.

### 지원 모듈 설계 (TASK-0b 가 가져다 쓰는 약속)

모든 모듈은 `integration_test/acceptance/open-to-unlock/support/` 에 있다. 이름은 구현 때 바꿔도 되지만 책임과 반환 꼴은 유지한다. 머리 주석에 시험 파일이 복사할 `vi.mock` 줄을 적는다. 상대 경로는 `integration_test/acceptance/open-to-unlock/` 바로 아래 시험 파일 기준이다.

| 파일 | export | 동작 |
|---|---|---|
| `timezone.ts` | `setTimeZone(zone)` | `process.env.TZ` 를 바꾸고 되돌리는 함수를 돌려준다. 되돌릴 때 원래 값이 없었으면 키를 지운다(`= undefined` 는 문자열 `undefined` 가 된다) |
| | `withTimeZone(zone, run)` | 바꾼 뒤 `run()` 을 기다려 결과를 돌려주고 던져도 `finally` 로 되돌린다. 동기·비동기 `run` 모두 받는다 |
| `match-paid-items.ts` | `fixtureMatchPaidItems(subjectId)` | match-deep 픽스처 subjectId 셋(`FIXTURE_SUBJECTS['match-deep']`)에 새 사본 `{ score: 87, cards: [강점, 부딪힘], advice }` 를 돌려준다. 그 밖(luck-deep 의 subjectId 포함)은 null 이다. 카드 둘과 조언 한 문장이 모두 `[<subjectId>]` 머리표와 서로 다른 어간을 가져 아홉 문장이 전부 다르다. 모두 10자 이상이고 리포트 픽스처의 어휘(아침 지하철·저녁 산책)와 이름표 값을 담지 않는다 |
| | `allFixtureMatchPaidItems()` | 셋을 표준 먼저 순서로 |
| | `fixtureMatchPaidItemsSource`, `matchPaidItemsSourceModule` | `MatchPaidItemsSource`(`items` 가 위 함수를 부른다)와 `vi.mock` 이 돌려줄 `{ getMatchPaidItemsSource }`. 머리 주석에 `vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("./support/match-paid-items")).matchPaidItemsSourceModule)` 를 적는다. 이 대체는 모듈 전체를 팩토리로 바꾸므로 `server-only` 대체 없이도 서지만 `report-content` 를 함께 불러오면 첫 판의 `server-only` 대체 줄이 필요하다 |
| `match-paid-forbidden.ts` | `scoreText(scoreLabel, score)` | 점수 틀 `{score}` 자리에 숫자를 넣은 문자열이다. 틀이 비었거나 `{score}` 가 없으면 던진다 |
| | `labelProbes(labels)` | `[strength, friction, adviceHeading, 점수 틀에서 {score} 앞 글자(양끝 공백을 뺀 값)]` 네 조각이다. 하나라도 비면 던진다 |
| | `buildForbiddenPaidItems(items, labels)` | 카드 문장·조언 문장·`scoreText(labels.score, item.score)` 를 중복 없이 모은다. 10자 거르기를 쓰지 않는다(점수 문자열은 9자) |
| | `titleCollisions(probes, reports?)` | 리포트 제목·섹션 제목에 조각이 든 제목 배열이다. 기본 `reports` 는 `allFixtureReports()` 이고 빈 배열이면 전제가 선다 |
| `dom-reading.ts` | `parseHtml(html)` | `{ document, close }` 를 돌려준다. `new JSDOM(html)` 로 읽는다 |
| | `findByKey(root, key)`, `findAllByKey(root, key)` | `[data-ux-key="<key>"]` 요소(문서 순서)다. 없으면 null 과 빈 배열이다 |
| | `visibleStrings(root)` | 루트(`Document` 면 `documentElement`)의 `textContent` 하나와 루트와 자손의 `title`·`aria-label`·`placeholder` 값들이다. 노드 환경에는 전역 `Node` 가 없어 노드 종류를 숫자(`nodeType` 9·1)로 가른다 |
| | `phrasesIn(rootOrHtml, needles)` | 문자열이면 HTML 로 읽는다. 문자열 needle 은 부분 문자열로 정규식 needle 은 `test` 로 `visibleStrings` 에서 찾아 찾은 needle 만 돌려준다. `g`·`y` 플래그 정규식은 받지 않는다 |
| `phrases.ts` | `PAYER_ONLY_PATTERNS`, `LEGAL_TIMING_PATTERNS`, `PAYMENT_TIMING_PATTERNS` | 테스트 계획 1절 원문 그대로다(아래 목록) |
| | `LEGAL_BLOCK_SELECTOR` | `p, li, dd, td, h1, h2, h3, h4, h5, h6` |
| | `splitLegalSentences(rootOrHtml)` | 블록마다 안쪽 블록 요소를 뺀 자기 텍스트를 공백 정리해 마침표 뒤에서 나누고 앞뒤 공백을 뗀 빈 문자열 아닌 조각을 문서 순서로 돌려준다 |
| | `sentencesMatching(sentences, patterns)` | 패턴 하나라도 맞는 조각만 돌려준다 |
| `sessions.ts` | `ownerCookieName(id)`, `ownerCookieValue(id, secret?)` | `own_<id>` 와 `createHmac('sha256', secret).update(id).digest('base64url')` 다. 기본 열쇠는 `OWNER_SECRET_FOR_TESTS` |
| | `SESSION_O`, `sessionP(subjectIds?)` | `{ name, cookies: Map }` 이다. 세션 P 의 기본은 픽스처 subjectId 여섯 모두의 쿠키다. 세션 O 의 쿠키는 비어 있다 |
| | `cookieHeaderOf(session)` | 세션 P 는 `이름=값` 을 `; ` 로 이은 문자열이고 세션 O 는 null 이다 |
| | `requestOf(session, url, init?)` | `init.headers` 를 합쳐 `Request` 를 만든다. `cookie` 헤더는 쿠키가 있을 때만 단다 |
| | `useSession(session)`, `nextHeadersSessionModule` | 모듈 상태로 현재 세션을 바꾸고(기본 세션 O) `vi.mock` 값이 `cookies()`·`headers()` 를 현재 세션으로 낸다. `cookies()` 는 `get`(`{ name, value }` 또는 undefined)·`getAll`·`has`·`set`(아무것도 안 함)·`delete`(아무것도 안 함)를 가진다. 머리 주석에 `vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/sessions")).nextHeadersSessionModule)` 를 적고 `page-env.ts` 의 `nextHeadersModule` 줄 대신 쓴다고 알린다 |
| `report-area.ts` | `reportAreaHtml(html, screen)` | 화면 번호 `01` 또는 `02` 의 Key `ux.open_to_unlock.<번호>.report_area` 요소의 `outerHTML` 이다. 없으면 null 이다. Key 문자열은 brief.md 5.1~5.2 표에서 옮긴 리터럴로 두고 TASK-0b 의 `ux-registry.ts` 를 가져오지 않는다 |
| | `sameReportArea(htmlP, htmlO, screen)` | 둘 다 있고 문자열이 같을 때만 true 다. 둘 다 없으면 false 다(null 끼리 같다고 거짓 통과하는 일을 막는다) |
| `mutation-recorder.ts` | `recordMutations(target, probe?, init?)` | `MutationObserver` 를 걸어 `{ stop }` 를 돌려준다. 콜백이 배달될 때마다 `{ records, seen: probe() }` 를 배치로 쌓는다. `stop()` 은 `takeRecords()` 로 미배달분도 배치로 더하고 연결을 끊고 배치 배열을 돌려준다. jsdom 환경 전용이다 |

`phrases.ts` 상수 원문(테스트 계획 1절):

- `PAYER_ONLY_PATTERNS`: `/결제한 (브라우저|기기)에서만/`, `/결제한 (사람|분)만/`, `/구매자만/`, `/구매한 분만/`
- `LEGAL_TIMING_PATTERNS`: `/제공이 시작/`, `/청약철회[^.]*제한/`, `/청약철회[^.]*할 수 없/`
- `PAYMENT_TIMING_PATTERNS`: `/결제가 끝나/`, `/결제와 동시에/`, `/결제하면 바로/`

### TASK-0b 가 알아야 할 사실

- 세션을 고르는 시험 파일은 `page-env.ts` 의 `nextHeadersModule` 줄 대신 `nextHeadersSessionModule` 줄을 걸고 `beforeEach` 에서 `useSession(...)` 을 부른다. 세션을 안 고르면 세션 O 다. `OWNER_SECRET` 은 세션 도우미가 쓰지 않는다(쿠키 값만 계산한다). `getReportAccess` 는 쿠키를 안 보므로 두 세션의 차이는 쿠키·헤더가 있느냐뿐이다.
- 이름표 도우미(`scoreText`·`labelProbes`·`buildForbiddenPaidItems`)는 이름표가 비면 던진다. 구현 task 가 `getMatchPaidItemsLabels` 를 채우기 전의 TC-open-to-unlock-048 은 이 던짐으로 빨갛다. 이름표 도우미를 모듈 최상위에서 부르지 않는다. 열기 전 HTML 검사는 `leakedFragments(html, [...buildForbiddenPaidItems(items, labels), ...labelProbes(labels)])` 로 쓴다. 테스트 머리 전제는 `expect(titleCollisions(labelProbes(labels))).toEqual([])` 다.
- `phrasesIn` 은 문자열 needle 과 정규식 needle 을 모두 받는다. TC-open-to-unlock-050·062·063 의 "텍스트와 `title`·`aria-label` 값에 0건" 은 `expect(phrasesIn(root, RETIRED)).toEqual([])` 로 쓴다. 판정 함수가 아무것도 못 찾는 거짓 통과를 막는 대조(옛 문장을 덧붙이면 실패)는 `root` 에 `p` 를 덧붙여 `phrasesIn` 이나 `sentencesMatching(splitLegalSentences(root), …)` 를 다시 부르면 된다.
- `splitLegalSentences` 는 마침표를 숫자 사이에서도 나누고 `p`·`li`·`dd`·`td`·`h1`~`h6` 밖의 텍스트는 보지 않는다(테스트 계획 1절 원문대로).
- `recordMutations` 로 TC-open-to-unlock-049 를 쓸 때 `probe` 에 `() => ({ body: findByKey(container, 본문Key) !== null, paid: findByKey(container, 궁합Key) !== null })` 꼴을 넘기고 `stop()` 한 배치마다 `body && !paid` 인 것이 없는지 본다.
- 교차 확인(batch 8)이 서지 않은 경우의 결과는 6절 batch 8 행에 있다.
