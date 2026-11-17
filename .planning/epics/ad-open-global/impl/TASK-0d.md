<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: ad-open-global
task-id: TASK-0d
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/tasks/TASK-0d.md
  - .planning/epics/ad-open-global/context/TASK-0d.md
  - .planning/epics/ad-open-global/context/TASK-0a.md
  - .planning/epics/ad-open-global/context/TASK-1.md
  - .planning/epics/ad-open-global/context/TASK-2.md
  - .planning/epics/ad-open-global/context/TASK-3.md
  - .planning/epics/ad-open-global/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 테스트 TC-001~010 과 env 시험, 앞 에픽 인수 시험 기대값 맞춤

## 판정 요약

- 만드는 것: 인수 시험 여섯 파일(TC 열 개), env 시험 두 파일, 두 루트의 `support/` 도우미. 모두 QA 소유 경로(`test/acceptance/ad-open-global/`·`integration_test/acceptance/ad-open-global/`)다. `apps/**` 는 바꾸지 않는다.
- 지금 판정할 것:
  1. 앞 에픽 인수 시험 기대값 맞춤(테스트 계획 5절)은 고칠 대상이 없다. `test/acceptance`·`integration_test/acceptance` 에서 `ANALYTICS_EVENT_PARAMS` 키 전체 집합, `listKoreanScreenSentences` 출처 목록, `PaidSlotContent` 값 목록을 글자로 고정한 단언을 찾았고 0건이다. 이벤트 시험은 모두 이벤트 하나씩 `toEqual` 로 보거나(`ga4-privacy.test.tsx:224`·`epic-20261104/task6-events.test.tsx:278-280`·`omikuji-draw/task2-events.test.tsx:129-135`·`type-intro-pages-32/task1-events.test.tsx:167·344`) 보낸 이벤트 이름으로 표를 찾는다(`e2-e3-54-23/task7-result-flow.test.tsx:328`). 해요체 시험(`epic-20261104/task6-copy-all.test.ts:87-146`)은 필수 글이 목록에 있는지와 위반 0건만 본다. `"guide_card"` 등은 UX 요소 이름 목록이지 `PaidSlotContent` 값 목록이 아니다. TASK-0a 기록 (자)와 같은 결론이다.
  2. 스텁이 던지는 호출(`createD1AdUnlockStore`·`createFileAdUnlockStore` 의 메서드, `handleSsvCallback` 경로의 저장소 등)은 `settle()` 로 감싸 `{ ok, value | error }` 를 받고 기대값과 견준다. 그래야 스텁 위 red 가 `AssertionError` 다(QA 규칙 red-first).
  3. 화면 요소를 누르기 전에 `expect(el, ...).not.toBeNull()` 로 먼저 단언한다. `getBy*` 는 못 찾으면 TestingLibraryElementError 를 던져 assertion 실패로 세지지 않는다.
  4. 결과·궁합 시드 `seedSubject` 는 Source 에 없다(TASK-0a 기록 (다)). 시험 지원 파일 안에 같은 이름의 도우미를 두고 앞 에픽 시험이 결과·궁합을 만드는 길(`saveReading`·`saveMatch` 계열, 앞 에픽 `support/` 의 시드 도우미)로 만든다.
  5. (batch 3, jsdom) jsdom 루트의 `seedSubject` 는 `test/acceptance/ad-open-global/support/subjects.ts` 에 두고 open-to-unlock `page-env.ts` 의 `libDbModule` 꼴로 `@/lib/db` 의 `store()` 를 대체한다. 시드한 아이디에만 `getReading`·`getMatch` 가 결과를 내고 `findPurchase` 는 늘 null 이다. jsdom 에 `sqliteD1()` 을 들이지 않으려는 것이다. integration 루트 지원 파일은 함께 만들어지는 중이라 import 하지 않고 상수도 따로 둔다.
  6. (batch 3) ADR-0037 6절의 `AdOpenedDetailProps`·`AdOpenedDetailView` 에는 결과 ID 칸이 없는데 안의 `AdGrantTracker` 는 `takeFreshGrant(product, subjectId)` 로 열림 표시를 꺼낸다. TC-009 (2) 는 `subjectId` 를 props 에 함께 넘긴다. 구현(TASK-2)이 다른 길로 받으면 이 칸은 쓰이지 않을 뿐이다.
  7. (batch 3) TC-007 (3) 의 실제 GPT 드라이버 경우는 패널 하나(screen `01`)만 본다. `loadGpt` 가 「한 번만 script 를 단다」 라서 같은 파일에서 두 번째 패널은 새 script 를 달지 않을 수 있다. 확인 대기 TC 의 시간 앞당기기는 250ms 씩 나눠 앞당기고 그때마다 마이크로태스크와 실제 매크로태스크를 돌린다(상태 조회 뒤 `fetch` 가 다음 타이머 전에 끝나게).
  8. (batch 3) TC-009 의 화면 진입 단언은 `reveal` 을 그 Key 요소 자신과 그 안에서 관찰 중인 요소 모두에 보낸다. `TrackOnFirstView` 가 어느 요소를 관찰하든 받게 하려는 것이다.
  9. (batch 2, node) 결제 안내 카드 Key 는 결과 화면이 `ux.epic_20261104.03.guide_card`, 궁합 화면이 `ux.epic_20261104.07.guide_card` 다. TC 원문은 결과 카드 Key 하나만 적었지만 궁합 화면의 실제 Key 는 07 이다(TASK-0a 기록 (마)). TC-001 은 화면에 맞는 Key 로 센다.
  10. (batch 2) TC-001 의 en 문맥은 접속 나라 US 에 해외 결제 스위치를 끈 판(`overseasSales: false`, 판매 제안 `overseas_closed`)이다. en 판매 스위치를 끈 판(`salesOpen: false`)은 판매 제안이 `locale_closed` 라 결제 화면이 판매 불가 안내가 아니라 404 를 던진다(`checkout-page.tsx` `checkoutRoute`). 그러면 원문의 「en 결제 화면에 판매 불가 안내 표지 1개」 를 볼 수 없다. TC-006 (1) 의 결제 모드 대조도 같은 까닭으로 US·DE 에 `overseasSales: false` 를 넘긴다(DE 는 `eu_uk`). TC-006 (2)·(3) 의 광고 모드 렌더는 원문대로 `salesOpen: false` 를 넘긴다(`AdUnlockScreenInput` 에 해외 결제 스위치 칸이 없다).
  11. (batch 2) 세 문맥 HTML 은 정규화 없이 글자 하나까지 같았다. 무작위 값이 HTML 에 섞이지 않아 접은 것이 없다.
  12. (batch 2) node 루트 `seedSubject` 는 `@/lib/db` 의 `store()` 를 지원 파일의 메모리 `Store`(`subjectDbModule`)로 바꾼 뒤 `@/lib/store` 의 `saveReading`·`saveMatch` 로 만든다. 실제 `.data/store.json` 에 생년월일을 쓰지 않으려는 것이다. 결제 화면(luck-deep)이 성별 없는 결과를 결과 화면으로 돌려보내서 시드에 성별·시각을 넣는다. 구매 기록은 open-to-unlock `store-holder` 의 메모리 저장소로 `getPurchaseStore` 를 바꾸고 `findPurchase` 도 같은 기록을 읽는다.
  13. (batch 2) d1 저장소의 DB 는 `sqliteD1()` 을 open-to-unlock `createRecordingD1` 로 감싼 것이다(omikuji-draw 와 같은 꼴). 로컬 Node 가 22.19 라 `?NNN` 자리표시를 그대로는 못 묶는다. TC-010 (4) 의 `pragma_table_info` 는 감싸지 않은 `raw` 로 돈다.
  14. (batch 2) 저장소는 처음 메서드를 부를 때 만든다(`makeStore` 의 지연 생성). 스텁이 만들 때 던지든 메서드에서 던지든 처리기 응답은 500 이고 목록 읽기는 `settle` 로 감싸 단언에서 실패한다. 저장소가 던진 값은 실패 메시지에 예외 글 대신 「읽기가 던졌다」 로 싣는다. 리포트에서 예외 글을 셀 때 assertion 실패가 섞이지 않게 하려는 것이다.
  15. (batch 2) 「거짓 통과 막기」 대조 렌더(TC-006 (1)·TC-008 대조 둘)는 `adUnlockScreenElement` 가 아니라 앞 에픽 진입점으로 한다. 지금 스텁 위에서도 대조가 통과해야 본문 단언에서 실패한다.
  16. (batch 2) 산 결과(P)의 결제 화면 주소는 지금 결과 화면으로 넘기는 redirect 를 던진다. 그래서 TC-008 (2) 의 「산 결과 리포트 자리 1개」 는 결과 화면에서 보고 결제 화면 주소는 ad 단계 렌더가 pay 단계와 같은지(던짐 여부·던진 글·리포트 자리 수)로 본다.
  17. (batch 2) `bodyText` 는 `header`·`footer` 와 함께 `script`·`style` 요소 글도 뺀다. 화면에 보이지 않는 글이 결제 낱말로 세지지 않게 하려는 것이다. TC-010 파일 저장소의 「건수를 담은 파일」 은 KST 날짜 값(`"2026-12-01"`)이 JSON 문자열로 든 파일이다. 요청 행의 만든 시각은 따옴표 안 글이 달라 걸리지 않는다.
  18. (batch 2) `NOTICE_EN` 은 `brief.md` 4.1 문구 표(157줄)에서 옮겼다. context 사본에는 상수 이름만 있고 값이 없었다.
  19. (리뷰 반영) TC-006 원문은 (1) 결제 모드 대조와 (2) 광고 모드 렌더를 「같은 문맥」 으로 적었지만 (2) 의 `salesOpen: false` 를 결제 모드로 그리면 판매 불가 안내가 아니라 404 다(판정 10). 그래서 (1) 은 앞 에픽 진입점의 해외 결제 끔 판으로 두고, DE 에서만 `adUnlockScreenElement` 같은 입력(판매 스위치 비움)으로 모드만 바꾼 대조 (2') 를 더했다. 결제 모드가 판매 불가 안내(`eu_uk`)이고 광고 모드가 그 안내 대신 광고 열기 묶음인지 본다. US 의 해외 결제 끔 판은 `AdUnlockScreenInput` 에 해외 결제 스위치 칸이 없어 같은 진입점으로 그릴 수 없다. TASK-3 이 그 칸을 더할지는 사람이 정한다.
  20. (리뷰 반영) TC-010 파일 저장소의 건수 파일은 따옴표 없는 KST 다음 날 글(`2026-12-02`)이 든 파일로 고른다. 건수 칸을 합성 키로 적는 꼴도 고르게 하려는 것이다. 다른 기록의 시각은 UTC ISO 라 이 글이 나오지 않는다.
  21. (리뷰 반영) TC-003 은 q2·q3 요청이 `created` 인지 먼저 보고, 처리기 응답 본문 대조에 (4) 의 확인 뒤 상태 조회 응답도 넣는다. jsdom 루트 `bodyText` 도 node 루트처럼 `script`·`style` 글을 뺀다.
  22. (리뷰, 사람 확인) ADR-0037 6절 `AdOpenedDetailProps`·`AdOpenedDetailView` 에는 결과 ID 칸이 없는데 `AdGrantTracker` 는 `subjectId` 가 필요하다. TC-009 (2) 는 `subjectId` 를 props 로 넘긴다(판정 6). TASK-2 가 다른 길로 받으면 구현이 맞아도 이 단언이 red 다. TASK-2 착수 전에 칸 이름을 정해야 한다.
- 남은 위험: TC-001 은 지금 green 이어야 해서 앞 에픽 진입점(`sale-screens.tsx`·`checkoutPageElement`)의 모듈 대체 꼴을 그대로 따라야 한다. 그 꼴이 바뀌면 이 TC 가 먼저 깨진다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `AdOpenedDetailProps` 에 결과 ID 칸이 없다(판정 22) | TASK-2 착수 전 계획(사람) | `subjectId: string` 칸을 계약에 적거나 TC-009 (2) 의 넘기는 꼴을 바꾼다 |
| `AdUnlockScreenInput` 에 해외 결제 스위치 칸이 없어 US 해외 결제 끔 판을 광고 진입점으로 그릴 수 없다(판정 19) | TASK-3 착수 전 계획(사람) | 칸을 더할지, US 는 (1) 앞 에픽 대조만으로 둘지 정한다 |

## 1. 가정·전제

- A1: 구현 코드(`apps/web/server/ad-unlock/**`·`apps/web/components/ad-unlock/**` 본문)는 읽지 않는다. 입력은 `context/` 사본의 시그니처·TC 원문, TASK-0a 기록, 시험 대역 `apps/web/test-support/ad-unlock.ts`, 앞 에픽 인수 시험 지원 파일이다.
- A2: 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(INDEX 「TC 와 파일 배치」 표).
- A3: TC-001 파일은 이 에픽 새 모듈을 import 하지 않는다(V4 의 `rg` 0줄).
- A4: 시각·토큰·결제 표지 상수는 테스트 안 독립 상수로 둔다(테스트 계획 1절).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `integration_test/acceptance/ad-open-global/support/constants.ts` | 신규 | 시각·토큰·PII·결제 표지·Key·고정 문구 상수 |
| `integration_test/acceptance/ad-open-global/support/helpers.ts` | 신규 | `settle`·`clockAt`·`adReq`·`ssv`·`openWithAd`·`STORES`·`seedSubject`·`norm`·`bodyText`·`parseHtml`·상세 본문 표지 |
| `integration_test/acceptance/ad-open-global/env.test.ts` | 신규 | node 환경 확인 |
| `integration_test/acceptance/ad-open-global/task1-reward-counts.test.ts` | 신규 | TC-010 |
| `integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts` | 신규 | TC-001(baseline green) |
| `integration_test/acceptance/ad-open-global/task3-screens.test.ts` | 신규 | TC-003·005·006·008 |
| `test/acceptance/ad-open-global/support/*.ts` | 신규 | 관찰자·`sessionStorage`·이동 대역, 가짜 서버, GA4 대역 묶음, 렌더 도우미 |
| `test/acceptance/ad-open-global/env.test.tsx` | 신규 | jsdom 환경 확인 |
| `test/acceptance/ad-open-global/task2-panel.test.tsx` | 신규 | TC-004·007 |
| `test/acceptance/ad-open-global/task2-events.test.tsx` | 신규 | TC-009 |
| `test/acceptance/ad-open-global/task3-offer.test.tsx` | 신규 | TC-002 |

**손대지 말 것**: `apps/**`, 앞 에픽 인수 시험 파일, `.github/**`, `ultra.config.json`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 두 루트 지원 파일과 env 시험 | 두 `support/`, `env.test.ts`, `env.test.tsx` | `corepack pnpm test test/acceptance/ad-open-global/env.test.tsx integration_test/acceptance/ad-open-global/env.test.ts` 통과 1 이상·실패 0·건너뜀 0 |
| 2 | node 루트 TC(001·003·005·006·008·010) | `task1-reward-counts.test.ts`, `task3-pay-mode.test.ts`, `task3-screens.test.ts` | TC-001 green, 나머지는 JSON 리포트에서 실패가 모두 assertion |
| 3 | jsdom 루트 TC(002·004·007·009) | `task2-panel.test.tsx`, `task2-events.test.tsx`, `task3-offer.test.tsx` | JSON 리포트에서 실패가 모두 assertion, 같은 첫 단언에서 멈추지 않음 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 1, 2, 3 | integration·widget | 두 루트를 JSON 리포트로 돌려 TC-002~010 실패가 모두 `AssertionError`, TC-001 통과, env 실패 0·건너뜀 0 |
| V2 | 2, 3 | integration·widget | TC 별 첫 실패 단언 메시지를 리포트에서 뽑아 서로 다르고 머리 단언 뒤인지 본다(TC-009 예외) |
| V3 | 3 | acceptance | 전체 인수 실행에서 이 에픽 밖 실패가 base 와 같다. 이 PR 은 앞 에픽 시험 파일을 바꾸지 않는다 |
| V4 | 3 | static | TC-ID 집합이 `authors` 와 같고 TC-001 파일의 금지 import 0줄, `git diff --stat origin/epic/ad-open-global -- apps` 빈 출력 |
| V5 | 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global` green |

## 5. 리스크·트레이드오프

- 리스크 1: 스텁 동작이 뒤 task 에서 바뀌면 머리 단언이 아닌 본문 단언에서만 실패해야 하는데 도우미가 상수를 견주면 안 된다. 대응: 도우미는 시험 대상 심볼만 부르고 상수는 TC 안에서 견준다.
- 리스크 2: TC-001 은 앞 에픽 렌더 진입점에 기댄다. 대응: 앞 에픽 인수 시험이 쓰는 모듈 대체 줄을 그대로 옮긴다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 2 (node 루트, env 포함) | V1 node 루트 충족 · integration `corepack pnpm test integration_test/acceptance/ad-open-global --reporter=default --reporter=json --outputFile.json=/tmp/ad-open-global-0d/node.json`: 37건 중 통과 27(env 26·TC-001 1)·실패 10·건너뜀 0·수집 오류 0. 실패 10건의 `failureMessages` 가 모두 `AssertionError` 로 시작하고 `not implemented`·`TypeError`·`Cannot find module` 이 0건이다. V2 node 루트 충족 · 같은 리포트에서 TC 별 첫 실패 단언이 서로 다르고 모두 머리 단언 뒤다: TC-003 `(1) 요청 응답 상태`(500 ≠ 200), TC-005 `(1) 쿠키 값 꼴`('' 이 HEX32 에 안 맞음), TC-006 `(2) 광고 열기 묶음 수 US luck-deep`(0 ≠ 1), TC-008 `(2) ad 단계 결과 화면 산 결과 리포트 자리 수`(0 ≠ 1), TC-010 `(1) 뒤 건수 행`(읽기가 던졌다 ≠ 행 하나). d1·file 이 같은 단언에서 멈춘다. V4 일부(이 batch 몫) · static: `task3-pay-mode.test.ts` 의 `server/ad-unlock\|components/ad-unlock\|test-support/ad-unlock` 0줄, node 루트 TC-ID 는 001·003·005·006·008·010. 부분 래퍼 `GATE_PARTIAL_RESULT=green checks=1 sha=39819808 files=1`(task3-pay-mode). V3·V5 는 batch 3 몫 | skip: 시험 파일만 더함 | 스텁 위 red 가 곧 빨간불 확인이다(TC-003·005·006·008·010, 위 V2 칸). TC-001: ko 결제 화면의 결제 버튼 기대 Key 를 `ux.open_to_unlock.04.pay_buttonX` 로 임시로 바꾸자 `TC-001 ko luck-deep 결제 화면 결제 버튼 수: expected +0 to be 1` 로 red, 되돌린 뒤 green | - 테스트: integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>- 테스트: integration_test/acceptance/ad-open-global/task1-reward-counts.test.ts ← V1·V2 — 케이스 2개(d1·file) / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트: integration_test/acceptance/ad-open-global/task3-screens.test.ts ← V1·V2 — 케이스 8개(TC 넷 × d1·file) / 경계값 2·단위 변환 0·판정 순서 6·null 빈값 0·화면 동작 0<br>- 테스트: integration_test/acceptance/ad-open-global/env.test.ts ← V1 — 케이스 26개 / 결함 종류 밖, V1 원문이 env 시험(실패 0·건너뜀 0·통과 1 이상)을 지정<br>- 테스트 이름: 제목 37개 대조, 걸린 것 없음(TC 제목은 테스트 계획 TC 제목 글을 그대로 옮겼다)<br>- 케이스 판단: 시나리오 37개 = 케이스 37개, TC 는 저장소 셋마다 한 케이스이고 env 는 환경 성질 하나에 한 케이스<br>- 주석 문체: `task1-reward-counts.test.ts`·`task3-screens.test.ts` 머리 주석 「글로 가를 때」 → 「글로 구분할 때」, `support/helpers.ts` 「처리기가 500 으로 답하고」 → 「처리기 응답이 500 으로 나오고」 로 고쳤다. 남은 직역·의인화·자리 0건(「산 결과 리포트 자리」 는 테스트 계획의 `ReportArea` 이름이다) |
| 3 (jsdom 루트, env 포함) | V1 충족(jsdom 루트) · widget `corepack pnpm test test/acceptance/ad-open-global --reporter=json` → `/tmp/ad-open-global-0d/jsdom.json`: jsdom 다섯 파일 수집 오류 0·건너뜀 0, env 15건 통과, TC 16건 실패가 모두 `AssertionError`(TypeError·TestingLibraryElementError·Cannot find module·not implemented 0건). 경로 필터가 `integration_test/acceptance/ad-open-global` 도 함께 잡아 그 파일도 돌았지만 판정에서 뺐다<br>V2 충족(jsdom 루트) · 첫 실패 단언: TC-002 (1) `결과 화면 결제 모드 본문 글의 가격 꼴 수` 0 ≥ 1, (2) `누르기 전 02.watch_button 개수`, (3) `누르기 전 01.watch_button 개수` / TC-004 (가)(나)·(다)·(라) `누르기 전 02.watch_button 개수` / TC-007 (1) `ad_offer 로 조립한 유료 안내 자리` 'guide_card' ≠ 'reward_card', (2) 네 경우 `01·02 no_fill·unsupported 누르기 전 watch_button 개수`, (3) `누르기 전 01.watch_button 개수` / TC-009 네 부분 `머리: ANALYTICS_EVENT_PARAMS.reward_offer_view` undefined(TASK-2 몫, 허용된 예외). TC-002·004·007 머리 단언(`adModeEnv`·`AD_UNIT_PATH_PATTERN`·확인 대기 상수·ko 고정 문구)은 모두 통과했다<br>V3·V4·V5 는 이 batch 행 밖(메인이 돌린다). jsdom 파일의 TC-ID 는 002·004·007·009 | skip: 시험 파일만 더함(export 공용 심볼 변경 없음) | 스텁 위 red 가 곧 빨간불 확인이다(컴포넌트 null·`assembleResultBody` 가 `monetization` 을 모름·`ANALYTICS_EVENT_PARAMS` 네 칸 없음). env 는 `norm` 시험 기대값을 `"광고  보고 열기"` 로 잠시 바꿔 1 failed / 14 passed 를 본 뒤 되돌려 15 passed 를 다시 봤다 | 테스트: test/acceptance/ad-open-global/env.test.tsx ← V1 — 케이스 15개 / 화면 동작 15(시험 환경 확인)<br>테스트: test/acceptance/ad-open-global/task2-panel.test.tsx ← V1·V2 — 케이스 9개 / 경계값 1(20초 한도)·판정 순서 1(다시 시도가 같은 요청을 먼저 묻기)·화면 동작 7<br>테스트: test/acceptance/ad-open-global/task2-events.test.tsx ← V1·V2 — 케이스 4개 / 화면 동작 4<br>테스트: test/acceptance/ad-open-global/task3-offer.test.tsx ← V1·V2 — 케이스 3개 / 화면 동작 3<br>테스트 이름: 제목 31개 대조, 걸린 것 1개 → `sessionStorage 를 붙잡으면` → `sessionStorage 값을 적어 두고 비운 뒤`<br>케이스 판단: 시나리오 31개 = 케이스 31개, 모두 TC 원문(V1·V2)·결함 종류 대응. TC 하나를 (가)(나)·(다)·(라) 처럼 관측 결과가 다른 부분으로 나눴다<br>모킹: `next/navigation` 이동 대역 ← TC-004 (다)·TC-009 (1), `fetch` 가짜 서버 ← TC-002 (2)·TC-004 (나)·TC-007 (2), `rewarded-ad` 의 `gptRewardedAdDriver` ← TC-009(테스트 계획 1절이 정한 대역)<br>주석 문체: `support/subjects.ts` 머리 「답한다」 의인화 → 「결과를 내고」 로 고침, 나머지 직역·의인화·자리 0건 |
| 마감(메인) | V1 충족 · `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global --reporter=json --outputFile.json=/tmp/ad-open-global-0d/both.json`: 68건 중 통과 42(env 41·TC-001 1)·실패 26·건너뜀 0·todo 0. 실패 26건 `failureMessages` 가 모두 `AssertionError` 로 시작한다<br>V2 충족 · 같은 리포트의 첫 실패 단언이 위 batch 2·3 행과 같다(TC 마다 메시지가 다르고 TC-009 만 머리 `ANALYTICS_EVENT_PARAMS` 에서 멈춘다)<br>V3 충족 · 전체 인수 실행 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 이 판(head)과 epic root(`origin/epic/ad-open-global` 39819808, 임시 base worktree)에서 같은 명령으로 돌렸다. head 1421건 실패 55, base 1353건 실패 29. head 의 이 에픽 밖 실패 29건이 base 실패 29건과 testcase 이름까지 같다(epic-20261104-034 1, omikuji-draw 005·008·009·010·011·012·014 27, result-expectation-gap-035 1). 이 PR 이 앞 에픽 시험 기대값을 바꾸지 않아 새로 실패한 앞 에픽 시험은 0건이다<br>V4 충족 · TC-ID 집합(Grep `TC-ad-open-global-[0-9]{3}` 두 루트)이 001~010 열 개로 `authors` 와 같다. `task3-pay-mode.test.ts` 의 금지 import 0줄. `git diff --stat origin/epic/ad-open-global -- apps` 빈 출력<br>V5 충족 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global` → `GATE_VERIFY_RESULT=green checks=5 sha=39819808`(커밋 전 작업트리, tree a236f181) | skip: 시험 파일만 더함 | 위 batch 행과 같다 | 새 테스트 없음(batch 2·3 행이 전부다) |
| 리뷰 반영(메인) | 판정 19~21 반영 뒤 `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global --reporter=json --outputFile.json=/tmp/ad-open-global-0d/both2.json`: 68건 중 통과 42·실패 26, 실패 26건 `failureMessages` 가 모두 `AssertionError` 로 시작(V1·V2 그대로). 새 단언은 기존 테스트 안에 더해 케이스 수는 그대로다 | skip: 시험 파일만 바뀜 | 스텁 위 red 그대로(새 단언 TC-006 (2')·TC-003 q2·q3 status 는 각 TC 의 앞선 단언 뒤에 있어 첫 실패 단언은 바뀌지 않았다) | - 테스트: integration_test/acceptance/ad-open-global/task3-screens.test.ts·task1-reward-counts.test.ts, test/acceptance/ad-open-global/support/helpers.ts ← V1·V2 — 새 케이스 0, 단언 보강<br>- 주석 문체: 새 주석 셋 직역·의인화 0건 |

## N. Notes

- 앞 에픽 인수 시험 맞춤 대상 검색 근거는 판정 요약 1.
